import { status } from "http-status";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import { validateCouponPayload } from "./coupons.helper";
import { CreateCouponPayload, UpdateCouponPayload } from "./coupons.validation";

// Helper: normalize coupon code
const normalizeCouponCode = (code: string) => code.trim().toUpperCase();

// Helper: convert BDT to cents (poisha)
const toCents = (amount: number) => Math.round(amount * 100);

// 1. Create Coupon
const createCoupon = async (payload: CreateCouponPayload) => {
    validateCouponPayload(payload);

    const code = normalizeCouponCode(payload.code);

    const existingCoupon = await prisma.coupon.findUnique({
        where: { code },
    });

    if (existingCoupon) {
        throw new AppError(
            status.CONFLICT,
            "A coupon with this code already exists.",
        );
    }

    return prisma.coupon.create({
        data: {
            code,
            ...(payload.description !== undefined && {
                description: payload.description,
            }),
            discountType: payload.discountType,
            discountValue: payload.discountValue,
            minOrderAmount: payload.minOrderAmount ?? null,
            maxDiscountAmount: payload.maxDiscountAmount ?? null,
            usageLimit: payload.usageLimit ?? null,
            usagePerUser: payload.usagePerUser ?? null,
            startsAt: new Date(payload.startsAt),
            expiresAt: new Date(payload.expiresAt),
            isActive: payload.isActive ?? true,
        },
    });
};

// 2. Get All Coupons
const getAllCoupons = async () => {
    return await prisma.coupon.findMany({
        where: {
            isDeleted: false,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

const getDeletedCoupons = async () => {
    return await prisma.coupon.findMany({
        where: { isDeleted: true },
        orderBy: { createdAt: "desc" },
    });
};

// 3. Get Single Coupon
const getCouponById = async (id: string) => {
    const coupon = await prisma.coupon.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });

    if (!coupon) {
        throw new AppError(status.NOT_FOUND, "Coupon not found.");
    }

    return coupon;
};

// 4. Update Coupon
const updateCoupon = async (id: string, payload: UpdateCouponPayload) => {
    const existingCoupon = await prisma.coupon.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });

    if (!existingCoupon) {
        throw new AppError(status.NOT_FOUND, "Coupon not found.");
    }

    validateCouponPayload(payload);

    const code = payload.code ? normalizeCouponCode(payload.code) : undefined;

    if (code && code !== existingCoupon.code) {
        const duplicateCoupon = await prisma.coupon.findUnique({
            where: { code },
        });

        if (duplicateCoupon) {
            throw new AppError(
                status.CONFLICT,
                "A coupon with this code already exists.",
            );
        }
    }

    const startsAt = payload.startsAt
        ? new Date(payload.startsAt)
        : existingCoupon.startsAt;

    const expiresAt = payload.expiresAt
        ? new Date(payload.expiresAt)
        : existingCoupon.expiresAt;

    if (expiresAt <= startsAt) {
        throw new AppError(
            status.BAD_REQUEST,
            "Expiry date must be later than the start date.",
        );
    }

    return prisma.coupon.update({
        where: { id },
        data: {
            ...(code !== undefined && { code }),
            ...(payload.description !== undefined && {
                description: payload.description,
            }),
            ...(payload.discountType !== undefined && {
                discountType: payload.discountType,
            }),
            ...(payload.discountValue !== undefined && {
                discountValue: payload.discountValue,
            }),
            ...(payload.minOrderAmount !== undefined && {
                minOrderAmount: payload.minOrderAmount,
            }),
            ...(payload.maxDiscountAmount !== undefined && {
                maxDiscountAmount: payload.maxDiscountAmount,
            }),
            ...(payload.usageLimit !== undefined && {
                usageLimit: payload.usageLimit,
            }),
            ...(payload.usagePerUser !== undefined && {
                usagePerUser: payload.usagePerUser,
            }),
            ...(payload.startsAt !== undefined && {
                startsAt: new Date(payload.startsAt),
            }),
            ...(payload.expiresAt !== undefined && {
                expiresAt: new Date(payload.expiresAt),
            }),
            ...(payload.isActive !== undefined && {
                isActive: payload.isActive,
            }),
        },
    });
};

// 5. Soft Delete Coupon
const deleteCoupon = async (id: string) => {
    const coupon = await prisma.coupon.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });

    if (!coupon) {
        throw new AppError(status.NOT_FOUND, "Coupon not found.");
    }

    return await prisma.coupon.update({
        where: { id },
        data: {
            isDeleted: true,
            deletedAt: new Date(),
            isActive: false,
        },
    });
};

const restoreCoupon = async (id: string) => {
    const coupon = await prisma.coupon.findFirst({
        where: { id },
    });

    if (!coupon) {
        throw new AppError(status.NOT_FOUND, "Coupon Not found");
    }

    if (!coupon.isDeleted) {
        throw new AppError(status.NOT_FOUND, "Coupon Already Active!");
    }

    return await prisma.coupon.update({
        where: { id },
        data: {
            isDeleted: false,
            deletedAt: null,
            isActive: true,
        },
    });
};

// 6. Validate Coupon for Customer
// subtotalCents must be calculated from the customer's actual cart.
const validateCoupon = async (userId: string, code: string) => {
    const cart = await prisma.cart.findUnique({
        where: {
            userId,
        },
        include: {
            items: {
                where: {
                    isDeleted: false,
                },
                include: {
                    variant: true,
                },
            },
        },
    });

    if (!cart || cart.isDeleted || cart.items.length === 0) {
        throw new AppError(status.BAD_REQUEST, "Your cart is empty.");
    }

    const subtotalCents = cart.items.reduce((total, item) => {
        return total + toCents(Number(item.variant.price)) * item.quantity;
    }, 0);

    if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
        throw new AppError(status.BAD_REQUEST, "Invalid order subtotal.");
    }

    const couponCode = normalizeCouponCode(code);

    const coupon = await prisma.coupon.findFirst({
        where: {
            code: couponCode,
            isActive: true,
            isDeleted: false,
        },
    });

    if (!coupon) {
        throw new AppError(status.BAD_REQUEST, "Invalid coupon code.");
    }

    const now = new Date();

    console.log({
        now: new Date().toISOString(),
        startsAt: coupon.startsAt.toISOString(),
        expiresAt: coupon.expiresAt.toISOString(),
    });

    if (now < coupon.startsAt || now > coupon.expiresAt) {
        throw new AppError(
            status.BAD_REQUEST,
            "This coupon is expired or not yet available.",
        );
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
        throw new AppError(
            status.BAD_REQUEST,
            "This coupon usage limit has been reached.",
        );
    }

    if (
        coupon.minOrderAmount !== null &&
        subtotalCents < toCents(Number(coupon.minOrderAmount))
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Your order does not meet the minimum order amount.",
        );
    }

    if (coupon.usagePerUser !== null) {
        const usageCount = await prisma.couponUsage.count({
            where: {
                couponId: coupon.id,
                userId,
            },
        });

        if (usageCount >= coupon.usagePerUser) {
            throw new AppError(
                status.BAD_REQUEST,
                "You have already used this coupon the maximum number of times.",
            );
        }
    }

    let discountCents = 0;

    if (coupon.discountType === "PERCENTAGE") {
        discountCents = Math.round(
            (subtotalCents * Number(coupon.discountValue)) / 100,
        );

        if (coupon.maxDiscountAmount !== null) {
            discountCents = Math.min(
                discountCents,
                toCents(Number(coupon.maxDiscountAmount)),
            );
        }
    } else {
        discountCents = toCents(Number(coupon.discountValue));
    }

    discountCents = Math.min(discountCents, subtotalCents);

    return {
        couponId: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: Number(coupon.discountValue),
        subtotal: subtotalCents / 100,
        discountAmount: discountCents / 100,
        discountCents,
    };
};

export const CouponService = {
    createCoupon,
    getAllCoupons,
    getDeletedCoupons,
    getCouponById,
    updateCoupon,
    validateCoupon,
    deleteCoupon,
    restoreCoupon,
};
