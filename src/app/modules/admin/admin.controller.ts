import { Request, Response } from "express";
import status from "http-status";
import { IQueryParams } from "../../interfaces/query.interface";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { AdminServices } from "./admin.services";
import {
    updateOrderStatusSchema,
    updateUserSchema,
} from "./admin.validation";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
    const result = await AdminServices.getAllUsers(
        req.query as IQueryParams,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Users retrieved successfully.",
        data: result.data,
        meta: result.meta,
    });
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
    const payload = updateUserSchema.parse(req.body);
    const result = await AdminServices.updateUser(
        req.params.userId as string,
        req.user.userId,
        payload,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User updated successfully.",
        data: result,
    });
});

const getAllOrders = catchAsync(async (req: Request, res: Response) => {
    const result = await AdminServices.getAllOrders(
        req.query as IQueryParams,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Orders retrieved successfully.",
        data: result.data,
        meta: result.meta,
    });
});

const updateOrderStatus = catchAsync(async (req: Request, res: Response) => {
    const payload = updateOrderStatusSchema.parse(req.body);
    const result = await AdminServices.updateOrderStatus(
        req.params.orderId as string,
        payload,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Order status updated successfully.",
        data: result,
    });
});

const getDashboardStats = catchAsync(async (_req: Request, res: Response) => {
    const result = await AdminServices.getDashboardStats();

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Dashboard statistics retrieved successfully.",
        data: result,
    });
});

export const AdminController = {
    getAllUsers,
    updateUser,
    getAllOrders,
    updateOrderStatus,
    getDashboardStats,
};