import { z } from "zod";

export const addItemSchema = z.object({
    variantId: z.string().min(1, "variantId is required"),
    quantity: z.number().int().min(1),
});

export const updateQuantitySchema = z.object({
    quantity: z.number().int().min(1),
});
