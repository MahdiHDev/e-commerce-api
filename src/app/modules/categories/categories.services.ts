import { Category, Prisma } from "../../../generated/client";
import { prisma } from "../../../lib/prisma";
import { CloudinaryService } from "../../../services/cloudinary";
import { UploadFile } from "../../../services/cloudinary/cloudinary.interface";
import { CloudinaryFolders } from "../../config/cloudinary.folders";
import AppError from "../../errorHelpers/AppError";
import { IQueryParams } from "../../interfaces/query.interface";
import { QueryBuilder } from "../../utils/QueryBuilder";
import {
    categoryFilterableFields,
    categorySearchableFields,
} from "./categories.constant";
import {
    CreateCategoryPayload,
    updateCategoryPayload,
} from "./categories.validation";

const getAllCategory = async (query: IQueryParams) => {
    const queryBuilder = new QueryBuilder<
        Category,
        Prisma.CategoryWhereInput,
        Prisma.CategoryInclude
    >(prisma.category, query, {
        searchableFields: categorySearchableFields,
        filterableFields: categoryFilterableFields,
    });

    const result = await queryBuilder
        .search()
        .filter()
        .where({
            isDeleted: false,
            parentId: null,
        })
        .paginate()
        .sort()
        .select({
            id: true,
            name: true,
            slug: true,
            imageUrl: true,
            createdAt: true,
            parent: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
            children: {
                where: {
                    isDeleted: false,
                },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
        })
        .execute();

    return result;
};

const getCategoryById = async (id: string) => {
    const category = await prisma.category.findFirst({
        where: {
            id,
            isDeleted: false,
        },
        select: {
            id: true,
            name: true,
            slug: true,
            createdAt: true,
            imageUrl: true,
            imageUrlPublicId: true,
            imageUrlName: true,
            imageUrlType: true,
            parent: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
            children: {
                where: {
                    isDeleted: false,
                },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                },
            },
        },
    });

    if (!category) {
        throw new AppError(404, "Category not found");
    }

    const {
        imageUrl,
        imageUrlPublicId,
        imageUrlName,
        imageUrlType,
        ...categoryData
    } = category;

    return {
        ...categoryData,
        img: {
            uri: imageUrl,
            publicId: imageUrlPublicId,
            name: imageUrlName,
            type: imageUrlType,
        },
    };
};

const getDeletedCategories = async (query: IQueryParams) => {
    const queryBuilder = new QueryBuilder<
        Category,
        Prisma.CategoryWhereInput,
        Prisma.CategoryInclude
    >(prisma.category, query, {
        searchableFields: categorySearchableFields,
        filterableFields: categoryFilterableFields,
    });

    const result = await queryBuilder
        .search()
        .filter()
        .where({
            isDeleted: true,
            // parentId: null,
        })
        .paginate()
        .sort()
        .select({
            id: true,
            name: true,
            slug: true,
            imageUrl: true,
            createdAt: true,
            parent: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
            children: {
                where: {
                    isDeleted: false,
                },
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
        })
        .execute();

    return result;
};

const createCategory = async (
    payload: CreateCategoryPayload,
    files?: Record<string, UploadFile[]>,
) => {
    const { parentId, slug, name } = payload;
    const categoryImgFile = files?.categoryImg?.[0];
    const categoryImg = categoryImgFile
        ? await CloudinaryService.upload(categoryImgFile, {
              folder: CloudinaryFolders.category.categoryImg,
          })
        : null;
    const uploadedPublicIds = categoryImg?.public_id
        ? [categoryImg.public_id]
        : [];

    try {
        const formattedSlug = slug.trim().toLowerCase().replace(/\s+/g, "-");

        const existingCategory = await prisma.category.findUnique({
            where: {
                slug,
            },
        });

        if (existingCategory) {
            if (existingCategory.isDeleted) {
                throw new AppError(
                    409,
                    "A deleted category already exists with this name/slug. Please restore it instead.",
                );
            }

            throw new AppError(409, "Category with this name already exists");
        }

        // If parentId is provided, verify parent category
        if (parentId) {
            const parentCategory = await prisma.category.findFirst({
                where: {
                    id: parentId,
                    isDeleted: false,
                },
            });

            if (!parentCategory) {
                throw new AppError(404, "Parent category not found");
            }
        }

        const category = await prisma.category.create({
            data: {
                name: name.trim(),
                slug: formattedSlug,
                parentId: parentId || null,
                ...(categoryImg &&
                    categoryImgFile && {
                        imageUrl: categoryImg.secure_url,
                        imageUrlPublicId: categoryImg.public_id,
                        imageUrlName: categoryImgFile.originalname,
                        imageUrlType: categoryImgFile.mimetype,
                    }),
            },
        });

        return category;
    } catch (error) {
        await Promise.all(
            uploadedPublicIds.map((publicId) =>
                CloudinaryService.delete(publicId),
            ),
        );

        throw error;
    }
};

const updateCategory = async (
    id: string,
    payload: updateCategoryPayload,
    files?: Record<string, UploadFile[]>,
) => {
    const { name, slug, parentId } = payload;

    // Check if category exists
    const existingCategory = await prisma.category.findFirst({
        where: {
            id,
            isDeleted: false,
        },
    });

    if (!existingCategory) {
        throw new AppError(404, "Category not found");
    }

    // Format slug if provided
    const formattedSlug = slug
        ? slug.trim().toLowerCase().replace(/\s+/g, "-")
        : undefined;

    // Check slug uniqueness if slug is being updated
    if (formattedSlug && formattedSlug !== existingCategory.slug) {
        const existingSlug = await prisma.category.findUnique({
            where: {
                slug: formattedSlug,
            },
        });

        if (existingSlug) {
            throw new AppError(409, "Category with this slug already exists");
        }
    }

    // If parentId is provided, validate parent category
    if (parentId) {
        // Prevent category from being its own parent
        if (parentId === id) {
            throw new AppError(400, "A category cannot be its own parent");
        }

        const parentCategory = await prisma.category.findFirst({
            where: {
                id: parentId,
                isDeleted: false,
            },
        });

        if (!parentCategory) {
            throw new AppError(404, "Parent category not found");
        }
    }

    const categoryImgFile = files?.categoryImg?.[0];
    const categoryImg = categoryImgFile
        ? await CloudinaryService.upload(categoryImgFile, {
              folder: CloudinaryFolders.category.categoryImg,
          })
        : null;
    const uploadedPublicIds = categoryImg?.public_id
        ? [categoryImg.public_id]
        : [];

    let updatedCategory: Category;
    try {
        updatedCategory = await prisma.category.update({
            where: {
                id,
            },
            data: {
                ...(name !== undefined && {
                    name: name.trim(),
                }),

                ...(formattedSlug !== undefined && {
                    slug: formattedSlug,
                }),

                ...(parentId !== undefined && {
                    parentId: parentId || null,
                }),

                ...(categoryImg &&
                    categoryImgFile && {
                        imageUrl: categoryImg.secure_url,
                        imageUrlPublicId: categoryImg.public_id,
                        imageUrlName: categoryImgFile.originalname,
                        imageUrlType: categoryImgFile.mimetype,
                    }),
            },
        });
    } catch (error) {
        await Promise.all(
            uploadedPublicIds.map((publicId) =>
                CloudinaryService.delete(publicId),
            ),
        );

        throw error;
    }

    if (categoryImg && existingCategory.imageUrlPublicId) {
        await CloudinaryService.delete(existingCategory.imageUrlPublicId);
    }
    return updatedCategory;
};

const deleteCategory = async (id: string) => {
    // Check if category exists
    const existingCategory = await prisma.category.findFirst({
        where: { id },
    });

    if (!existingCategory || existingCategory.isDeleted) {
        throw new AppError(404, "Category not found");
    }

    const result = await prisma.category.update({
        where: { id },
        data: {
            isDeleted: true,
            deletedAt: new Date(),
        },
    });

    return result;
};

const restoreCategory = async (id: string) => {
    const existingCategory = await prisma.category.findFirst({
        where: { id },
    });

    if (!existingCategory) {
        throw new AppError(404, "Category not found");
    }

    // check if category is already active
    if (!existingCategory.isDeleted) {
        throw new AppError(400, "Category is already Active");
    }

    const result = await prisma.category.update({
        where: { id },
        data: {
            isDeleted: false,
            deletedAt: null,
        },
    });

    return result;
};

export const CategoryService = {
    getAllCategory,
    getCategoryById,
    getDeletedCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    restoreCategory,
};
