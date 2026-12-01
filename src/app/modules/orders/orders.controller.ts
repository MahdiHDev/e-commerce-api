import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../errorHelpers/AppError";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { OrdersService } from "./orders.service";
import { createOrderSchema } from "./orders.validation";

const createOrder = catchAsync(async (req: Request, res: Response) => {
    const payload = createOrderSchema.parse(req.body);
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found.");
    }

    const result = await OrdersService.createOrder(userId, payload);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Order created successfully.",
        data: result,
    });
});

const getOrders = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found.");
    }

    const result = await OrdersService.getOrders(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Orders retrieved successfully.",
        data: result,
    });
});

const getOrder = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found.");
    }

    const result = await OrdersService.getOrder(
        userId,
        req.params.orderId as string,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Order retrieved successfully.",
        data: result,
    });
});

const cancelOrder = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found.");
    }

    const result = await OrdersService.cancelOrder(
        userId,
        req.params.orderId as string,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Order cancelled successfully.",
        data: result,
    });
});

export const OrdersController = {
    createOrder,
    getOrders,
    getOrder,
    cancelOrder,
};