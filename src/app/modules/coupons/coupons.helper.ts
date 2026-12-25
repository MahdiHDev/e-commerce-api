import status from "http-status";
import AppError from "../../errorHelpers/AppError";
import { CreateCouponPayload, UpdateCouponPayload } from "./coupons.validation";

export const validateCouponPayload = (
    payload: CreateCouponPayload | UpdateCouponPayload,
) => {
    if (
        payload.discountValue !== undefined &&
        (!Number.isFinite(payload.discountValue) || payload.discountValue <= 0)
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Discount value must be greater than zero.",
        );
    }

    if (
        payload.discountType === "PERCENTAGE" &&
        payload.discountValue !== undefined &&
        payload.discountValue > 100
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Percentage discount cannot exceed 100%.",
        );
    }

    if (
        payload.minOrderAmount !== undefined &&
        payload.minOrderAmount !== null &&
        payload.minOrderAmount < 0
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Minimum order amount cannot be negative.",
        );
    }

    if (
        payload.maxDiscountAmount !== undefined &&
        payload.maxDiscountAmount !== null &&
        payload.maxDiscountAmount < 0
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Maximum discount amount cannot be negative.",
        );
    }

    if (
        payload.usageLimit !== undefined &&
        payload.usageLimit !== null &&
        (!Number.isInteger(payload.usageLimit) || payload.usageLimit < 1)
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Usage limit must be a positive integer.",
        );
    }

    if (
        payload.usagePerUser !== undefined &&
        payload.usagePerUser !== null &&
        (!Number.isInteger(payload.usagePerUser) || payload.usagePerUser < 1)
    ) {
        throw new AppError(
            status.BAD_REQUEST,
            "Per-user usage limit must be a positive integer.",
        );
    }

    if (payload.startsAt && payload.expiresAt) {
        if (
            new Date(payload.expiresAt).getTime() <=
            new Date(payload.startsAt).getTime()
        ) {
            throw new AppError(
                status.BAD_REQUEST,
                "Expiry date must be later than the start date.",
            );
        }
    }
};
