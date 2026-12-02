import { z } from "zod";
import {
    OrderStatus,
    UserRole,
    UserStatus,
} from "../../../generated/enums";

export const updateUserSchema = z
    .object({
        role: z.enum(UserRole).optional(),
        status: z.enum(UserStatus).optional(),
    })
    .refine((payload) => Object.keys(payload).length > 0, {
        message: "At least one of role or status must be provided.",
    });

export const updateOrderStatusSchema = z.object({
    status: z.enum(OrderStatus),
});

export type UpdateUserPayload = z.infer<typeof updateUserSchema>;
export type UpdateOrderStatusPayload = z.infer<
    typeof updateOrderStatusSchema
>;