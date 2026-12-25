import { z } from "zod";

export const updateShippingSettingsValidation = z.object({
    insideDhakaFee: z.coerce.number().min(0),
    outsideDhakaFee: z.coerce.number().min(0),
});
