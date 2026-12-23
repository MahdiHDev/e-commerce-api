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

const getDeletedFeaturedCategories = async () => {
    const deletedFeaturedCategories = await prisma.featuredCategory.findMany({
        where: {
            isDeleted: true,
            category: {
                is: {
                    isDeleted: false,
                },
            },
        },
        orderBy: {
            position: "asc",
        },
        select: {
            id: true,
            categoryId: true,
            position: true,
            category: {
                select: {
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
        },
    });

    return deletedFeaturedCategories.map((featuredCategory) => ({
        id: featuredCategory.id,
        categoryId: featuredCategory.categoryId,
        position: featuredCategory.position,
        name: featuredCategory.category.name,
        slug: featuredCategory.category.slug,
        imageUrl: featuredCategory.category.imageUrl,
    }));
};

const getFeaturedCategories = async () => {
    const featuredCategories = await prisma.featuredCategory.findMany({
        where: {
            isDeleted: false,
            category: {
                is: {
                    isDeleted: false,
                },
            },
        },
        orderBy: {
            position: "asc",
        },
        select: {
            id: true,
            position: true,
            category: {
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    imageUrl: true,
                },
            },
        },
    });

    return featuredCategories.map((featuredCategory) => ({
        id: featuredCategory.id,
        categoryId: featuredCategory.category.id,
        position: featuredCategory.position,
        name: featuredCategory.category.name,
        slug: featuredCategory.category.slug,
        imageUrl: featuredCategory.category.imageUrl,
    }));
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

const createFeaturedCategory = async (categoryId: string[]) => {
    const existingFeaturedCategories = await prisma.featuredCategory.findMany({
        where: {
            categoryId: {
                in: categoryId,
            },
            isDeleted: false,
        },
    });

    if (existingFeaturedCategories.length > 0) {
        const existingCategoryIds = existingFeaturedCategories.map(
            (fc) => fc.categoryId,
        );
        throw new AppError(
            409,
            `Featured categories already exist for category IDs: ${existingCategoryIds.join(
                ", ",
            )}`,
        );
    }

    const lastPosition = await prisma.featuredCategory.findFirst({
        where: { isDeleted: false },
        orderBy: { position: "desc" },
        select: { position: true },
    });

    const firstPosition = (lastPosition?.position ?? -1) + 1;

    const featuredCategoriesData = categoryId.map((id, index) => ({
        categoryId: id,
        position: firstPosition + index,
    }));

    return await prisma.$transaction(
        featuredCategoriesData.map((data) =>
            prisma.featuredCategory.create({
                data,
            }),
        ),
    );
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

const updateFeaturedCategoryPositions = async (
    positions: number[],
): Promise<void> => {
    const featuredCategories = await prisma.featuredCategory.findMany({
        where: { isDeleted: false },
        orderBy: { position: "asc" },
    });

    if (positions.length !== featuredCategories.length) {
        throw new AppError(
            400,
            "Provide one position for each existing featured category.",
        );
    }

    const updates = featuredCategories.map((featuredCategory, index) => {
        const position = positions[index];

        if (position === undefined) {
            throw new AppError(
                400,
                "Provide one position for each existing featured category.",
            );
        }

        return prisma.featuredCategory.update({
            where: { id: featuredCategory.id },
            data: { position },
        });
    });

    await prisma.$transaction(updates);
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

const deleteFeaturedCategory = async (categoryId: string) => {
    const existingFeaturedCategory = await prisma.featuredCategory.findFirst({
        where: {
            categoryId,
            isDeleted: false,
        },
    });

    if (!existingFeaturedCategory) {
        throw new AppError(404, "Featured category not found");
    }

    const result = await prisma.featuredCategory.update({
        where: { id: existingFeaturedCategory.id },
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

const restoreFeaturedCategory = async (categoryId: string) => {
    const existingFeaturedCategory = await prisma.featuredCategory.findFirst({
        where: {
            categoryId,
        },
    });

    if (!existingFeaturedCategory) {
        throw new AppError(404, "Featured category not found");
    }

    // check if featured category is already active
    if (!existingFeaturedCategory.isDeleted) {
        throw new AppError(400, "Featured category is already Active");
    }

    const result = await prisma.featuredCategory.update({
        where: { id: existingFeaturedCategory.id },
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
    getDeletedFeaturedCategories,
    getFeaturedCategories,
    createCategory,
    createFeaturedCategory,
    updateCategory,
    updateFeaturedCategoryPositions,
    deleteCategory,
    deleteFeaturedCategory,
    restoreCategory,
    restoreFeaturedCategory,
};
