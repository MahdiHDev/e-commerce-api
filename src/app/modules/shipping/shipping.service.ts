import status from "http-status";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";

const getShippingSettings = async () => {
    const settings = await prisma.shippingSettings.findFirst({
        where: { isActive: true },
    });

    if (!settings) {
        throw new AppError(status.NOT_FOUND, "Shipping settings not found.");
    }

    return settings;
};

const updateShippingSettings = async (payload: {
    insideDhakaFee: number;
    outsideDhakaFee: number;
}) => {
    const existingSettings = await prisma.shippingSettings.findFirst();

    if (!existingSettings) {
        return prisma.shippingSettings.create({
            data: payload,
        });
    }

    return prisma.shippingSettings.update({
        where: { id: existingSettings.id },
        data: payload,
    });
};

export const shippingService = {
    getShippingSettings,
    updateShippingSettings,
};
