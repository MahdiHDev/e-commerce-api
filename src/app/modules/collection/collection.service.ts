import { Collection, Prisma } from "../../../generated/client";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import { IQueryParams } from "../../interfaces/query.interface";
import { QueryBuilder } from "../../utils/QueryBuilder";
import {
    AddCollectionProductsPayload,
    CreateCollectionPayload,
    UpdateCollectionPayload,
} from "./collection.validation";

const collectionInclude = {
    _count: {
        select: {
            products: true,
        },
    },
    products: {
        where: {
            product: {
                isDeleted: false,
                status: "ACTIVE",
            },
        },
        include: {
            product: {
                include: {
                    images: {
                        where: { isDeleted: false },
                        orderBy: { position: "asc" },
                        select: {
                            id: true,
                            url: true,
                        },
                        take: 1,
                    },
                    variants: {
                        where: { isDeleted: false },
                        select: {
                            id: true,
                            price: true,
                            sku: true,
                            stockQuantity: true,
                            // optionValues: {
                            //     select: {
                            //         optionValue: {
                            //             select: {
                            //                 images: {
                            //                     where: { isDeleted: false },
                            //                     orderBy: { position: "asc" },
                            //                     take: 1,
                            //                     select: {
                            //                         url: true,
                            //                     },
                            //                 },
                            //             },
                            //         },
                            //     },
                            // },
                        },
                        take: 1,
                    },
                },
            },
        },
    },
} satisfies Prisma.CollectionInclude;

type CollectionWithProducts = Prisma.CollectionGetPayload<{
    include: typeof collectionInclude;
}>;

const formatCollection = (collection: CollectionWithProducts) => ({
    ...collection,
    products: collection.products.map((item) => ({
        ...item,
        product: {
            ...item.product,
        },
    })),
});

const getCollectionList = async (
    query: IQueryParams,
    includeInactive: boolean,
) => {
    const queryBuilder = new QueryBuilder<
        Collection,
        Prisma.CollectionWhereInput,
        Prisma.CollectionInclude
    >(prisma.collection, query, {
        searchableFields: ["name", "slug"],
        filterableFields: ["isActive"],
    });

    const result = await queryBuilder
        .search()
        .filter()
        .where(includeInactive ? {} : { isActive: true })
        .include({
            _count: {
                select: {
                    products: true,
                },
            },
        })
        .paginate()
        .sort()
        .fields()
        .execute();

    return result;
};

const getAllCollections = async (query: IQueryParams) => {
    return getCollectionList(query, false);
};

const getAllCollectionsForAdmin = async (query: IQueryParams) => {
    return getCollectionList(query, true);
};

const getCollectionById = async (id: string, includeInactive = false) => {
    const collection = await prisma.collection.findFirst({
        where: {
            id,
            ...(includeInactive ? {} : { isActive: true }),
        },
        include: collectionInclude,
    });

    if (!collection) {
        throw new AppError(404, "Collection not found.");
    }

    return formatCollection(collection);
};

const getCollectionBySlug = async (slug: string, includeInactive = false) => {
    const collection = await prisma.collection.findFirst({
        where: {
            slug,
            ...(includeInactive ? {} : { isActive: true }),
        },
        include: collectionInclude,
    });

    if (!collection) {
        throw new AppError(404, "Collection not found.");
    }

    return formatCollection(collection);
};

const getCollectionProducts = async (id: string) => {
    const collection = await getCollectionById(id);
    return collection.products.map(({ product }) => product);
};

const createCollection = async (payload: CreateCollectionPayload) => {
    const slug = payload.slug.trim().toLowerCase().replace(/\s+/g, "-");
    const existingCollection = await prisma.collection.findUnique({
        where: { slug },
    });

    if (existingCollection) {
        throw new AppError(409, "A collection with this slug already exists.");
    }

    return prisma.collection.create({
        data: {
            name: payload.name.trim(),
            slug,
            ...(payload.description !== undefined
                ? { description: payload.description }
                : {}),
            ...(payload.imageUrl !== undefined
                ? { imageUrl: payload.imageUrl }
                : {}),
            ...(payload.isActive !== undefined
                ? { isActive: payload.isActive }
                : {}),
        },
    });
};

const updateCollection = async (
    id: string,
    payload: UpdateCollectionPayload,
) => {
    const existingCollection = await prisma.collection.findUnique({
        where: { id },
    });

    if (!existingCollection) {
        throw new AppError(404, "Collection not found.");
    }

    const slug =
        payload.slug === undefined
            ? undefined
            : payload.slug.trim().toLowerCase().replace(/\s+/g, "-");

    if (slug && slug !== existingCollection.slug) {
        const collectionWithSlug = await prisma.collection.findUnique({
            where: { slug },
        });

        if (collectionWithSlug) {
            throw new AppError(
                409,
                "A collection with this slug already exists.",
            );
        }
    }

    return prisma.collection.update({
        where: { id },
        data: {
            ...(payload.name !== undefined
                ? { name: payload.name.trim() }
                : {}),
            ...(slug !== undefined ? { slug } : {}),
            ...(payload.description !== undefined
                ? { description: payload.description }
                : {}),
            ...(payload.imageUrl !== undefined
                ? { imageUrl: payload.imageUrl }
                : {}),
            ...(payload.isActive !== undefined
                ? { isActive: payload.isActive }
                : {}),
        },
    });
};

const deleteCollection = async (id: string) => {
    const existingCollection = await prisma.collection.findUnique({
        where: { id },
    });

    if (!existingCollection) {
        throw new AppError(404, "Collection not found.");
    }

    return prisma.collection.delete({
        where: { id },
    });
};

const addProductsToCollection = async (
    id: string,
    payload: AddCollectionProductsPayload,
) => {
    const collection = await prisma.collection.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!collection) {
        throw new AppError(404, "Collection not found.");
    }

    const products = await prisma.product.findMany({
        where: {
            id: { in: payload.productIds },
            isDeleted: false,
        },
        select: { id: true },
    });

    if (products.length !== payload.productIds.length) {
        throw new AppError(
            404,
            "One or more products were not found or are deleted.",
        );
    }

    await prisma.productCollection.createMany({
        data: payload.productIds.map((productId) => ({
            collectionId: id,
            productId,
        })),
        skipDuplicates: true,
    });

    return getCollectionById(id, true);
};

const removeProductFromCollection = async (id: string, productId: string) => {
    const result = await prisma.productCollection.deleteMany({
        where: {
            collectionId: id,
            productId,
        },
    });

    if (result.count === 0) {
        throw new AppError(404, "Product is not in this collection.");
    }

    return { collectionId: id, productId };
};

export const CollectionService = {
    getAllCollections,
    getAllCollectionsForAdmin,
    getCollectionById,
    getCollectionProducts,
    getCollectionBySlug,
    createCollection,
    updateCollection,
    deleteCollection,
    addProductsToCollection,
    removeProductFromCollection,
};
