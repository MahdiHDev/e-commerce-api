import { z } from "zod";
import { PaymentMethod } from "../../../generated/enums";

export const createOrderSchema = z.object({
    paymentMethod: z.enum(PaymentMethod),
});

export type CreateOrderPayload = z.infer<typeof createOrderSchema>;