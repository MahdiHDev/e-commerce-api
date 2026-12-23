import { Request, Response } from "express";
import status from "http-status";
import { UploadFile } from "../../../services/cloudinary/cloudinary.interface";
import { IQueryParams } from "../../interfaces/query.interface";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CategoryService } from "./categories.services";
import {
    createCategorySchema,
    updateCategorySchema,
} from "./categories.validation";

const getAllCategory = catchAsync(async (req: Request, res: Response) => {
    const query = req.query;

    const result = await CategoryService.getAllCategory(query as IQueryParams);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Categories fetched successfully",
        data: result.data,
        meta: result.meta,
    });
});

const getFeaturedCategories = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CategoryService.getFeaturedCategories();

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Featured Categories fetched successfully",
            data: result,
        });
    },
);

const getCategoryById = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await CategoryService.getCategoryById(id as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Category by Id fetched successfully",
        data: result,
    });
});

const getDeletedCategories = catchAsync(async (req: Request, res: Response) => {
    const query = req.query;

    const result = await CategoryService.getDeletedCategories(
        query as IQueryParams,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Deleted Categories fetched successfully",
        data: result.data,
        meta: result.meta,
    });
});

const getDeletedFeaturedCategories = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CategoryService.getDeletedFeaturedCategories();

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Deleted Featured Categories fetched successfully",
            data: result,
        });
    },
);

const createCategory = catchAsync(async (req: Request, res: Response) => {
    const payload = createCategorySchema.parse(JSON.parse(req.body.data));
    const files = req.files as Record<string, UploadFile[]>;
    const result = await CategoryService.createCategory(payload, files);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Category Created successfully",
        data: result,
    });
});

const createFeaturedCategory = catchAsync(
    async (req: Request, res: Response) => {
        const payload = req.body.categoryId as string[];

        if (!payload || !Array.isArray(payload) || payload.length === 0) {
            return sendResponse(res, {
                httpStatusCode: status.BAD_REQUEST,
                success: false,
                message:
                    "Invalid payload. Please provide an array of category IDs.",
            });
        }

        const result = await CategoryService.createFeaturedCategory(payload);

        sendResponse(res, {
            httpStatusCode: status.CREATED,
            success: true,
            message: "Featured Category Created successfully",
            data: result,
        });
    },
);

const updateCategory = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const payload = updateCategorySchema.parse(JSON.parse(req.body.data));
    const files = req.files as Record<string, UploadFile[]>;

    const result = await CategoryService.updateCategory(
        id as string,
        payload,
        files,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Category Updated Successfully",
        data: result,
    });
});

const updateBannerPositions = catchAsync(
    async (req: Request, res: Response) => {
        const { positions } = req.body;

        if (!Array.isArray(positions)) {
            return sendResponse(res, {
                httpStatusCode: status.BAD_REQUEST,
                success: false,
                message:
                    "Invalid payload. Please provide an array of positions.",
            });
        }

        await CategoryService.updateFeaturedCategoryPositions(positions);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Featured category positions updated successfully",
        });
    },
);

const deleteCategory = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await CategoryService.deleteCategory(id as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Category Deleted Successfully",
        data: result,
    });
});

const deleteFeaturedCategory = catchAsync(
    async (req: Request, res: Response) => {
        const { id } = req.params;

        const result = await CategoryService.deleteFeaturedCategory(
            id as string,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Featured Category Deleted Successfully",
            data: result,
        });
    },
);

const restoreCategory = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await CategoryService.restoreCategory(id as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Category Restored Successfully",
        data: result,
    });
});

const restoreFeaturedCategory = catchAsync(
    async (req: Request, res: Response) => {
        const { id } = req.params;

        const result = await CategoryService.restoreFeaturedCategory(
            id as string,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Featured Category Restored Successfully",
            data: result,
        });
    },
);

export const CategoryController = {
    getAllCategory,
    getCategoryById,
    getDeletedCategories,
    getDeletedFeaturedCategories,
    getFeaturedCategories,
    createCategory,
    createFeaturedCategory,
    updateCategory,
    updateBannerPositions,
    deleteCategory,
    deleteFeaturedCategory,
    restoreCategory,
    restoreFeaturedCategory,
};
