import { Request, Response } from "express";
import status from "http-status";
import AppError from "../../errorHelpers/AppError";

import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CartServices } from "./cart.services";
import { addItemSchema, updateQuantitySchema } from "./cart.validation";

const getCart = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User Not found");
    }

    const result = await CartServices.getCart(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Cart retrieved successfully",
        data: result,
    });
});

const addItem = catchAsync(async (req: Request, res: Response) => {
    const payload = addItemSchema.parse(req.body);

    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User Not found");
    }

    const result = await CartServices.addItem(userId, payload);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Item added to cart",
        data: result,
    });
});

const updateItemQuantity = catchAsync(async (req: Request, res: Response) => {
    const { itemId } = req.params;
    const { quantity } = updateQuantitySchema.parse(req.body);

    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User Not found");
    }

    const result = await CartServices.updateItemQuantity(
        userId,
        itemId as string,
        quantity,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Cart item updated",
        data: result,
    });
});

const removeItem = catchAsync(async (req: Request, res: Response) => {
    const { itemId } = req.params;

    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User Not found");
    }

    const result = await CartServices.removeItem(userId, itemId as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Item removed from cart",
        data: result,
    });
});

const clearCart = catchAsync(async (req: Request, res: Response) => {
    const { userId } = req.user;

    if (!userId) {
        throw new AppError(status.NOT_FOUND, "User Not found");
    }
    const result = await CartServices.clearCart(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Cart cleared",
        data: result,
    });
});

export const CartControllers = {
    getCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
};
