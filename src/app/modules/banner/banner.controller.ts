import { Request, Response } from "express";
import status from "http-status";
import { UploadFile } from "../../../services/cloudinary/cloudinary.interface";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { bannerService } from "./banner.services";
import { updateBannerPositionsSchema } from "./banner.validation";

const getBannerImages = catchAsync(async (req: Request, res: Response) => {
    const result = await bannerService.getBannerImages();

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Banner images fetched successfully",
        data: result,
    });
});

const createBanner = catchAsync(async (req: Request, res: Response) => {
    const files = req.files as Record<string, UploadFile[]>;
    const result = await bannerService.createBanner(files);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Banner images created successfully",
        data: result,
    });
});

const updateBannerPositions = catchAsync(
    async (req: Request, res: Response) => {
        const { positions } = updateBannerPositionsSchema.parse(req.body);
        await bannerService.updateBannerPositions(positions);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Banner image positions updated successfully",
        });
    },
);

const deleteBannerImage = catchAsync(async (req: Request, res: Response) => {
    const { bannerImageId } = req.params;
    await bannerService.deleteBannerImage(bannerImageId as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Banner image deleted successfully",
    });
});

export const BannerController = {
    getBannerImages,
    createBanner,
    updateBannerPositions,
    deleteBannerImage,
};
