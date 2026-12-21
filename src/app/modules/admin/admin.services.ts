import { Order, Prisma, User } from "../../../generated/client";
import { OrderStatus, UserRole, UserStatus } from "../../../generated/enums";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import { IQueryParams } from "../../interfaces/query.interface";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { addOrderItemImages } from "../orders/order.helpers";
import { OrdersService } from "../orders/orders.service";
import {
    UpdateOrderStatusPayload,
    UpdateUserPayload,
} from "./admin.validation";

const LOW_STOCK_THRESHOLD = 5;

const getAllUsers = async (query: IQueryParams) => {
    const queryBuilder = new QueryBuilder<
        User,
        Prisma.UserWhereInput,
        Prisma.UserInclude
    >(prisma.user, query, {
        searchableFields: ["name", "email"],
        filterableFields: ["role", "status"],
    });

    const result = await queryBuilder
        .search()
        .filter()
        .where({ isDeleted: false })
        .include({
            _count: {
                select: {
                    orders: true,
                },
            },
        })
        .paginate()
        .sort()
        .fields()
        .execute();

    return result;
};

const updateUser = async (
    userId: string,
    actingAdminId: string,
    payload: UpdateUserPayload,
) => {
    const user = await prisma.user.findFirst({
        where: {
            id: userId,
            isDeleted: false,
        },
        select: {
            id: true,
        },
    });

    if (!user) {
        throw new AppError(404, "User not found.");
    }

    if (
        userId === actingAdminId &&
        ((payload.role !== undefined && payload.role !== UserRole.ADMIN) ||
            (payload.status !== undefined &&
                payload.status !== UserStatus.ACTIVE))
    ) {
        throw new AppError(
            400,
            "You cannot remove your own active administrator access.",
        );
    }

    return prisma.user.update({
        where: { id: userId },
        data: {
            ...(payload.role !== undefined ? { role: payload.role } : {}),
            ...(payload.status !== undefined ? { status: payload.status } : {}),
        },
    });
};

const getAllOrders = async (query: IQueryParams) => {
    const queryBuilder = new QueryBuilder<
        Order,
        Prisma.OrderWhereInput,
        Prisma.OrderInclude
    >(prisma.order, query, {
        searchableFields: ["orderNumber", "shippingName", "user.email"],
        filterableFields: ["status", "userId"],
        relationTypes: {
            user: "one",
        },
    });

    const result = await queryBuilder
        .search()
        .filter()
        .where({ isDeleted: false })
        .include({
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            items: {
                where: { isDeleted: false },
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
            payments: {
                where: { isDeleted: false },
            },
        })
        .paginate()
        .sort()
        .fields()
        .execute();

    return {
        ...result,
        data: result.data.map((order) => ({
            ...order,
            items: addOrderItemImages(
                (
                    order as Order & {
                        items: Parameters<typeof addOrderItemImages>[0];
                    }
                ).items,
            ),
        })),
    };
};

const updateOrderStatus = async (
    orderId: string,
    payload: UpdateOrderStatusPayload,
) => {
    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            isDeleted: false,
        },
        select: {
            id: true,
            userId: true,
            status: true,
        },
    });

    if (!order) {
        throw new AppError(404, "Order not found.");
    }

    if (order.status === payload.status) {
        const unchanged = await prisma.order.findUniqueOrThrow({
            where: { id: orderId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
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
            ...unchanged,
            items: addOrderItemImages(unchanged.items),
        };
    }

    if (
        order.status === OrderStatus.CANCELLED ||
        order.status === OrderStatus.REFUNDED
    ) {
        throw new AppError(
            409,
            "Cancelled or refunded orders cannot change status.",
        );
    }

    if (payload.status === OrderStatus.CANCELLED) {
        return OrdersService.cancelOrder(order.userId, orderId);
    }

    const result = await prisma.order.updateMany({
        where: {
            id: orderId,
            isDeleted: false,
            status: order.status,
        },
        data: {
            status: payload.status,
        },
    });

    if (result.count !== 1) {
        throw new AppError(409, "Order status changed; please try again.");
    }

    const updated = await prisma.order.findUniqueOrThrow({
        where: { id: orderId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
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
    return {
        ...updated,
        items: addOrderItemImages(updated.items),
    };
};

const getDashboardStats = async () => {
    const [
        totalUsers,
        activeUsers,
        inactiveUsers,
        bannedUsers,
        totalOrders,
        groupedOrders,
        totalProducts,
        activeProducts,
        lowStockVariants,
        paidPayments,
    ] = await Promise.all([
        prisma.user.count({ where: { isDeleted: false } }),
        prisma.user.count({
            where: { isDeleted: false, status: UserStatus.ACTIVE },
        }),
        prisma.user.count({
            where: { isDeleted: false, status: UserStatus.INACTIVE },
        }),
        prisma.user.count({
            where: { isDeleted: false, status: UserStatus.BANNED },
        }),
        prisma.order.count({ where: { isDeleted: false } }),
        prisma.order.groupBy({
            by: ["status"],
            where: { isDeleted: false },
            _count: { _all: true },
        }),
        prisma.product.count({ where: { isDeleted: false } }),
        prisma.product.count({
            where: {
                isDeleted: false,
                status: "ACTIVE",
            },
        }),
        prisma.productVariant.count({
            where: {
                isDeleted: false,
                stockQuantity: { lte: LOW_STOCK_THRESHOLD },
                product: {
                    isDeleted: false,
                    status: "ACTIVE",
                },
            },
        }),
        prisma.payment.aggregate({
            where: {
                isDeleted: false,
                status: "PAID",
                order: {
                    isDeleted: false,
                    status: {
                        notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED],
                    },
                },
            },
            _sum: {
                amount: true,
            },
        }),
    ]);

    const orderCountsByStatus = Object.fromEntries(
        Object.values(OrderStatus).map((status) => [
            status,
            groupedOrders.find((group) => group.status === status)?._count
                ._all ?? 0,
        ]),
    );

    return {
        users: {
            total: totalUsers,
            active: activeUsers,
            inactive: inactiveUsers,
            banned: bannedUsers,
        },
        orders: {
            total: totalOrders,
            byStatus: orderCountsByStatus,
        },
        products: {
            total: totalProducts,
            active: activeProducts,
            lowStockVariants,
            lowStockThreshold: LOW_STOCK_THRESHOLD,
        },
        revenue: Number(paidPayments._sum.amount ?? 0),
    };
};

export const AdminServices = {
    getAllUsers,
    updateUser,
    getAllOrders,
    updateOrderStatus,
    getDashboardStats,
};
