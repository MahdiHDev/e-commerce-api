import z from "zod";

export const updateBannerPositionsSchema = z.object({
    positions: z.array(z.coerce.number().int().min(0)),
});
