import { Request, Response } from "express";
import status from "http-status";
import { IQueryParams } from "../../interfaces/query.interface";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponse";
import { CollectionService } from "./collection.service";
import {
    addCollectionProductsSchema,
    createCollectionSchema,
    updateCollectionSchema,
} from "./collection.validation";

const getAllCollections = catchAsync(async (req: Request, res: Response) => {
    const result = await CollectionService.getAllCollections(
        req.query as IQueryParams,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Collections retrieved successfully.",
        data: result.data,
        meta: result.meta,
    });
});

const getAllCollectionsForAdmin = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CollectionService.getAllCollectionsForAdmin(
            req.query as IQueryParams,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Collections retrieved successfully.",
            data: result.data,
            meta: result.meta,
        });
    },
);

const getCollectionById = catchAsync(async (req: Request, res: Response) => {
    const result = await CollectionService.getCollectionById(
        req.params.id as string,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Collection retrieved successfully.",
        data: result,
    });
});

const getCollectionByIdForAdmin = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CollectionService.getCollectionById(
            req.params.id as string,
            true,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Collection retrieved successfully.",
            data: result,
        });
    },
);

const getCollectionBySlug = catchAsync(async (req: Request, res: Response) => {
    const result = await CollectionService.getCollectionBySlug(
        req.params.slug as string,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Collection retrieved successfully.",
        data: result,
    });
});

const getCollectionProducts = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CollectionService.getCollectionProducts(
            req.params.id as string,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Collection products retrieved successfully.",
            data: result,
        });
    },
);

const createCollection = catchAsync(async (req: Request, res: Response) => {
    const payload = createCollectionSchema.parse(req.body);
    const result = await CollectionService.createCollection(payload);

    sendResponse(res, {
        httpStatusCode: status.CREATED,
        success: true,
        message: "Collection created successfully.",
        data: result,
    });
});

const updateCollection = catchAsync(async (req: Request, res: Response) => {
    const payload = updateCollectionSchema.parse(req.body);
    const result = await CollectionService.updateCollection(
        req.params.id as string,
        payload,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Collection updated successfully.",
        data: result,
    });
});

const deleteCollection = catchAsync(async (req: Request, res: Response) => {
    const result = await CollectionService.deleteCollection(
        req.params.id as string,
    );

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Collection deleted successfully.",
        data: result,
    });
});

const addProductsToCollection = catchAsync(
    async (req: Request, res: Response) => {
        const payload = addCollectionProductsSchema.parse(req.body);
        const result = await CollectionService.addProductsToCollection(
            req.params.id as string,
            payload,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Products added to collection successfully.",
            data: result,
        });
    },
);

const removeProductFromCollection = catchAsync(
    async (req: Request, res: Response) => {
        const result = await CollectionService.removeProductFromCollection(
            req.params.id as string,
            req.params.productId as string,
        );

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Product removed from collection successfully.",
            data: result,
        });
    },
);

export const CollectionController = {
    getAllCollections,
    getAllCollectionsForAdmin,
    getCollectionById,
    getCollectionByIdForAdmin,
    getCollectionProducts,
    getCollectionBySlug,
    createCollection,
    updateCollection,
    deleteCollection,
    addProductsToCollection,
    removeProductFromCollection,
};
