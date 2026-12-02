import { z } from "zod";

export const createCollectionSchema = z.object({
    name: z.string().trim().min(1, "Collection name is required").max(100),
    slug: z.string().trim().min(1, "Collection slug is required").max(120),
    description: z.string().trim().nullable().optional(),
    imageUrl: z.string().url().nullable().optional(),
    isActive: z.boolean().optional(),
});

export const updateCollectionSchema = z
    .object({
        name: z.string().trim().min(1).max(100).optional(),
        slug: z.string().trim().min(1).max(120).optional(),
        description: z.string().trim().nullable().optional(),
        imageUrl: z.string().url().nullable().optional(),
        isActive: z.boolean().optional(),
    })
    .refine((payload) => Object.keys(payload).length > 0, {
        message: "At least one collection field must be provided.",
    });

export const addCollectionProductsSchema = z
    .object({
        productIds: z.array(z.string().uuid()).min(1),
    })
    .refine(
        ({ productIds }) => new Set(productIds).size === productIds.length,
        { message: "Duplicate product IDs are not allowed." },
    );

export type CreateCollectionPayload = z.infer<
    typeof createCollectionSchema
>;
export type UpdateCollectionPayload = z.infer<
    typeof updateCollectionSchema
>;
export type AddCollectionProductsPayload = z.infer<
    typeof addCollectionProductsSchema
>;