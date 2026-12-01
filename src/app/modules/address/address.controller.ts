import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../errorHelpers/AppError";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { AddressService } from "./address.services";
import {
    createAddressSchema,
    updateAddressSchema,
} from "./address.validation";

const getAddress = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    const result = await AddressService.getAddresss(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Address retrieved successfully",
        data: result,
    });
});

const createAddress = catchAsync(async (req: Request, res: Response) => {
    const payload = createAddressSchema.parse(req.body);
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    const result = await AddressService.createAddresss(userId, payload);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Address created successfully",
        data: result,
    });
});

const updateAddress = catchAsync(async (req: Request, res: Response) => {
    const payload = updateAddressSchema.parse(req.body);
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    const result = await AddressService.updateAddresss(userId, payload);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Address updated successfully",
        data: result,
    });
});

const deleteAddress = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    const result = await AddressService.deleteAddresss(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Address deleted successfully",
        data: result,
    });
});

export const AddressController = {
    getAddress,
    createAddress,
    updateAddress,
    deleteAddress,
};