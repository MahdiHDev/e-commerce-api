import { Request, Response } from "express";
import status from "http-status";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { shippingService } from "./shipping.service";
import { updateShippingSettingsValidation } from "./shipping.validation";

const getShippingSettings = catchAsync(async (req: Request, res: Response) => {
    const result = await shippingService.getShippingSettings();

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Shipping settings fetched successfully.",
        data: result,
    });
});

const updateShippingSettings = catchAsync(
    async (req: Request, res: Response) => {
        const payload = updateShippingSettingsValidation.parse(req.body);

        const result = await shippingService.updateShippingSettings(payload);

        sendResponse(res, {
            httpStatusCode: status.CREATED,
            success: true,
            message: "Shipping settings updated successfully.",
            data: result,
        });
    },
);

export const shippingController = {
    getShippingSettings,
    updateShippingSettings,
};
