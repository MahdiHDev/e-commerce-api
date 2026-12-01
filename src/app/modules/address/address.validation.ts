import { z } from "zod";

const addressFields = {
    fullName: z.string().trim().min(1).max(100),
    phone: z.string().trim().min(1).max(30),
    address1: z.string().trim().min(1).max(255),
    address2: z.string().trim().max(255).nullable().optional(),
    city: z.string().trim().min(1).max(100),
    upozila: z.string().trim().min(1).max(100),
    district: z.string().trim().min(1).max(100),
    country: z.string().trim().min(1).max(100),
};

export const createAddressSchema = z.object({
    ...addressFields,
    country: addressFields.country.default("Bangladesh"),
});

export const updateAddressSchema = z
    .object(addressFields)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one address field must be provided.",
    });

export type CreateAddressPayload = z.infer<typeof createAddressSchema>;
export type UpdateAddressPayload = z.infer<typeof updateAddressSchema>;
