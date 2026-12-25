import status from "http-status";
import { randomUUID } from "node:crypto";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import { addOrderItemImages } from "./order.helpers";
import { CreateOrderPayload } from "./orders.validation";

const createOrder = async (userId: string, payload: CreateOrderPayload) => {
    return prisma.$transaction(async (transaction) => {
        const address = await transaction.address.findUnique({
            where: { userId },
        });

        if (!address || address.deletedAt !== null) {
            throw new AppError(
                status.BAD_REQUEST,
                "Add a shipping address before placing an order.",
            );
        }

        const cart = await transaction.cart.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        variant: {
                            include: {
                                product: true,
                            },
                        },
                    },
                },
            },
        });

        if (!cart || cart.items.length === 0) {
            throw new AppError(status.BAD_REQUEST, "Your cart is empty.");
        }

        for (const item of cart.items) {
            if (
                item.variant.isDeleted ||
                item.variant.product.isDeleted ||
                item.variant.product.status !== "ACTIVE"
            ) {
                throw new AppError(
                    status.BAD_REQUEST,
                    `${item.variant.product.name} is no longer available.`,
                );
            }
        }

        const lineItems = cart.items.map((item) => {
            const unitPriceCents = Math.round(Number(item.variant.price) * 100);
            const totalPriceCents = unitPriceCents * item.quantity;

            return {
                totalPriceCents,
                data: {
                    variantId: item.variantId,
                    productName: item.variant.product.name,
                    sku: item.variant.sku,
                    unitPrice: unitPriceCents / 100,
                    quantity: item.quantity,
                    totalPrice: totalPriceCents / 100,
                },
            };
        });
        const subtotalCents = lineItems.reduce(
            (total, item) => total + item.totalPriceCents,
            0,
        );

        // Get active shipping settings
        const shippingSettings = await transaction.shippingSettings.findFirst({
            where: { isActive: true },
        });

        if (!shippingSettings) {
            throw new AppError(
                status.INTERNAL_SERVER_ERROR,
                "Shipping settings are not configured.",
            );
        }

        // Determine shipping fee based on delivery district
        const isInsideDhaka = address.district.trim().toLowerCase() === "dhaka";

        const shippingFeeCents = Math.round(
            Number(
                isInsideDhaka
                    ? shippingSettings.insideDhakaFee
                    : shippingSettings.outsideDhakaFee,
            ) * 100,
        );

        // Calculate final amount in cents to avoid floating-point errors
        const grandTotalCents = subtotalCents + shippingFeeCents;

        const subtotal = subtotalCents / 100;
        const shippingFee = shippingFeeCents / 100;
        const grandTotal = grandTotalCents / 100;

        for (const item of cart.items) {
            const stockUpdate = await transaction.productVariant.updateMany({
                where: {
                    id: item.variantId,
                    isDeleted: false,
                    stockQuantity: { gte: item.quantity },
                },
                data: {
                    stockQuantity: { decrement: item.quantity },
                },
            });

            if (stockUpdate.count !== 1) {
                throw new AppError(
                    status.CONFLICT,
                    `Insufficient stock for ${item.variant.product.name}.`,
                );
            }
        }

        const order = await transaction.order.create({
            data: {
                orderNumber: `ORD-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`,
                userId,

                subtotal,
                shippingFee,
                discountTotal: 0,
                tax: 0,
                grandTotal,

                shippingName: address.fullName,
                shippingPhone: address.phone,
                shippingAddress: [
                    address.address1,
                    address.address2,
                    address.upozila,
                    address.district,
                ]
                    .filter(Boolean)
                    .join(", "),
                shippingCity: address.city,
                shippingCountry: address.country,

                items: {
                    create: lineItems.map((item) => item.data),
                },

                payments: {
                    create: {
                        method: payload.paymentMethod,
                        amount: grandTotal,
                    },
                },
            },
            include: {
                items: {
                    include: {
                        variant: {
                            include: {
                                optionValues: {
                                    include: {
                                        optionValue: {
                                            include: {
                                                images: {
                                                    where: { isDeleted: false },
                                                    orderBy: {
                                                        position: "asc",
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                                product: {
                                    include: {
                                        images: {
                                            where: { isDeleted: false },
                                            orderBy: { position: "asc" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                payments: true,
            },
        });

        await transaction.cartItem.deleteMany({
            where: { cartId: cart.id },
        });

        return {
            ...order,
            items: addOrderItemImages(order.items),
        };
    });
};

const getOrders = async (userId: string) => {
    const orders = await prisma.order.findMany({
        where: {
            userId,
            isDeleted: false,
        },
        include: {
            items: {
                include: {
                    variant: {
                        include: {
                            optionValues: {
                                include: {
                                    optionValue: {
                                        include: {
                                            images: {
                                                where: { isDeleted: false },
                                                orderBy: { position: "asc" },
                                            },
                                        },
                                    },
                                },
                            },
                            product: {
                                include: {
                                    images: {
                                        where: { isDeleted: false },
                                        orderBy: { position: "asc" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            payments: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return orders.map((order) => ({
        ...order,
        items: addOrderItemImages(order.items),
    }));
};

const getOrder = async (userId: string, orderId: string) => {
    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            userId,
            isDeleted: false,
        },
        include: {
            items: {
                include: {
                    variant: {
                        include: {
                            optionValues: {
                                include: {
                                    optionValue: {
                                        include: {
                                            images: {
                                                where: { isDeleted: false },
                                                orderBy: { position: "asc" },
                                            },
                                        },
                                    },
                                },
                            },
                            product: {
                                include: {
                                    images: {
                                        where: { isDeleted: false },
                                        orderBy: { position: "asc" },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            payments: true,
        },
    });

    if (!order) {
        throw new AppError(status.NOT_FOUND, "Order not found.");
    }

    return {
        ...order,
        items: addOrderItemImages(order.items),
    };
};

const cancelOrder = async (userId: string, orderId: string) => {
    return prisma.$transaction(async (transaction) => {
        const order = await transaction.order.findFirst({
            where: {
                id: orderId,
                userId,
                isDeleted: false,
            },
            include: {
                items: {
                    where: { isDeleted: false },
                },
                payments: {
                    where: { isDeleted: false },
                },
            },
        });

        if (!order) {
            throw new AppError(status.NOT_FOUND, "Order not found.");
        }

        if (order.status !== "PENDING") {
            throw new AppError(
                status.CONFLICT,
                "Only pending orders can be cancelled.",
            );
        }

        const cancelledPayments = await transaction.payment.updateMany({
            where: {
                orderId,
                isDeleted: false,
                status: { in: ["PENDING", "FAILED", "CANCELLED"] },
            },
            data: {
                status: "CANCELLED",
            },
        });

        if (cancelledPayments.count !== order.payments.length) {
            throw new AppError(
                status.CONFLICT,
                "Orders with paid or processing payments cannot be cancelled.",
            );
        }

        const cancelledOrder = await transaction.order.updateMany({
            where: {
                id: orderId,
                userId,
                isDeleted: false,
                status: "PENDING",
            },
            data: {
                status: "CANCELLED",
            },
        });

        if (cancelledOrder.count !== 1) {
            throw new AppError(
                status.CONFLICT,
                "This order can no longer be cancelled.",
            );
        }

        for (const item of order.items) {
            const restoredVariant = await transaction.productVariant.updateMany(
                {
                    where: { id: item.variantId },
                    data: {
                        stockQuantity: { increment: item.quantity },
                    },
                },
            );

            if (restoredVariant.count !== 1) {
                throw new AppError(
                    status.CONFLICT,
                    "Unable to restore inventory for this order.",
                );
            }
        }

        const cancelled = await transaction.order.findUniqueOrThrow({
            where: { id: orderId },
            include: {
                items: {
                    include: {
                        variant: {
                            include: {
                                optionValues: {
                                    include: {
                                        optionValue: {
                                            include: {
                                                images: {
                                                    where: { isDeleted: false },
                                                    orderBy: {
                                                        position: "asc",
                                                    },
                                                },
                                            },
                                        },
                                    },
                                },
                                product: {
                                    include: {
                                        images: {
                                            where: { isDeleted: false },
                                            orderBy: { position: "asc" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                payments: true,
            },
        });

        return {
            ...cancelled,
            items: addOrderItemImages(cancelled.items),
        };
    });
};

export const OrdersService = {
    createOrder,
    getOrders,
    getOrder,
    cancelOrder,
};
