import { z } from "zod";
import { PaymentMethod } from "../../../generated/enums";

export const createOrderSchema = z.object({
    paymentMethod: z.enum(PaymentMethod),
    couponCode: z.string().trim().min(3).max(30).optional(),
});

export type CreateOrderPayload = z.infer<typeof createOrderSchema>;
