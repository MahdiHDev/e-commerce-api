import { z } from "zod";

const discountTypeEnum = z.enum(["PERCENTAGE", "FIXED"], {
    error: "Discount type must be either PERCENTAGE or FIXED.",
});

const couponCode = z
    .string()
    .trim()
    .min(3, "Coupon code must be at least 3 characters.")
    .max(30, "Coupon code cannot exceed 30 characters.")
    .transform((value) => value.toUpperCase());

// Create Coupon Validation
export const createCouponSchema = z
    .object({
        code: couponCode,

        description: z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters.")
            .optional(),

        discountType: discountTypeEnum,

        discountValue: z.coerce
            .number()
            .finite()
            .positive("Discount value must be greater than zero."),

        minOrderAmount: z.coerce
            .number()
            .finite()
            .min(0, "Minimum order amount cannot be negative.")
            .nullable()
            .optional(),

        maxDiscountAmount: z.coerce
            .number()
            .finite()
            .min(0, "Maximum discount amount cannot be negative.")
            .nullable()
            .optional(),

        usageLimit: z.coerce
            .number()
            .int()
            .positive("Usage limit must be a positive integer.")
            .nullable()
            .optional(),

        usagePerUser: z.coerce
            .number()
            .int()
            .positive("Per-user usage limit must be a positive integer.")
            .nullable()
            .optional(),

        startsAt: z.coerce.date(),

        expiresAt: z.coerce.date(),

        isActive: z.boolean().optional().default(true),
    })
    .superRefine((data, ctx) => {
        if (data.discountType === "PERCENTAGE" && data.discountValue > 100) {
            ctx.addIssue({
                code: "custom",
                path: ["discountValue"],
                message: "Percentage discount cannot exceed 100%.",
            });
        }

        if (data.expiresAt <= data.startsAt) {
            ctx.addIssue({
                code: "custom",
                path: ["expiresAt"],
                message: "Expiry date must be later than the start date.",
            });
        }

        if (data.discountType === "FIXED" && data.maxDiscountAmount != null) {
            ctx.addIssue({
                code: "custom",
                path: ["maxDiscountAmount"],
                message:
                    "Maximum discount amount is only applicable to percentage coupons.",
            });
        }
    });

// Update Coupon Validation
export const updateCouponSchema = z
    .object({
        code: couponCode.optional(),

        description: z
            .string()
            .trim()
            .max(500, "Description cannot exceed 500 characters.")
            .optional(),

        discountType: discountTypeEnum.optional(),

        discountValue: z.coerce
            .number()
            .finite()
            .positive("Discount value must be greater than zero.")
            .optional(),

        minOrderAmount: z.coerce
            .number()
            .finite()
            .min(0, "Minimum order amount cannot be negative.")
            .nullable()
            .optional(),

        maxDiscountAmount: z.coerce
            .number()
            .finite()
            .min(0, "Maximum discount amount cannot be negative.")
            .nullable()
            .optional(),

        usageLimit: z.coerce
            .number()
            .int()
            .positive("Usage limit must be a positive integer.")
            .nullable()
            .optional(),

        usagePerUser: z.coerce
            .number()
            .int()
            .positive("Per-user usage limit must be a positive integer.")
            .nullable()
            .optional(),

        startsAt: z.coerce.date().optional(),

        expiresAt: z.coerce.date().optional(),

        isActive: z.boolean().optional(),
    })
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "Provide at least one field to update.",
    )
    .superRefine((data, ctx) => {
        if (
            data.discountType === "PERCENTAGE" &&
            data.discountValue !== undefined &&
            data.discountValue > 100
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["discountValue"],
                message: "Percentage discount cannot exceed 100%.",
            });
        }

        if (data.discountType === "FIXED" && data.maxDiscountAmount != null) {
            ctx.addIssue({
                code: "custom",
                path: ["maxDiscountAmount"],
                message:
                    "Maximum discount amount is only applicable to percentage coupons.",
            });
        }

        if (
            data.startsAt &&
            data.expiresAt &&
            data.expiresAt <= data.startsAt
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["expiresAt"],
                message: "Expiry date must be later than the start date.",
            });
        }
    });

// Validate Coupon
export const validateCouponSchema = z.object({
    code: couponCode,
});

// Inferred Types
export type CreateCouponPayload = z.infer<typeof createCouponSchema>;

export type UpdateCouponPayload = z.infer<typeof updateCouponSchema>;

export type ValidateCouponPayload = z.infer<typeof validateCouponSchema>;
