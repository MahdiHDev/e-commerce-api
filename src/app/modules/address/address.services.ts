import status from "http-status";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import {
    CreateAddressPayload,
    UpdateAddressPayload,
} from "./address.validation";

const getAddresss = async (userId: string) => {
    const address = await prisma.address.findFirst({
        where: {
            userId,
            deletedAt: null,
        },
    });

    if (!address) {
        throw new AppError(status.NOT_FOUND, "Address not found");
    }

    return address;
};

const createAddresss = async (
    userId: string,
    payload: CreateAddressPayload,
) => {
    const { address2, ...addressFields } = payload;
    const existingAddress = await prisma.address.findUnique({
        where: { userId },
    });

    if (existingAddress && existingAddress.deletedAt === null) {
        throw new AppError(
            status.CONFLICT,
            "Address already exists. Please update it instead.",
        );
    }

    return prisma.address.upsert({
        where: { userId },
        update: {
            ...addressFields,
            ...(address2 === undefined ? {} : { address2 }),
            deletedAt: null,
        },
        create: {
            ...addressFields,
            ...(address2 === undefined ? {} : { address2 }),
            userId,
        },
    });
};

const updateAddresss = async (
    userId: string,
    payload: UpdateAddressPayload,
) => {
    const existingAddress = await prisma.address.findFirst({
        where: {
            userId,
            deletedAt: null,
        },
    });

    if (!existingAddress) {
        throw new AppError(status.NOT_FOUND, "Address not found");
    }

    return prisma.address.update({
        where: { id: existingAddress.id },
        data: {
            ...(payload.fullName !== undefined
                ? { fullName: payload.fullName }
                : {}),
            ...(payload.phone !== undefined ? { phone: payload.phone } : {}),
            ...(payload.address1 !== undefined
                ? { address1: payload.address1 }
                : {}),
            ...(payload.address2 !== undefined
                ? { address2: payload.address2 }
                : {}),
            ...(payload.city !== undefined ? { city: payload.city } : {}),
            ...(payload.upozila !== undefined
                ? { upozila: payload.upozila }
                : {}),
            ...(payload.district !== undefined
                ? { district: payload.district }
                : {}),
            ...(payload.country !== undefined
                ? { country: payload.country }
                : {}),
        },
    });
};

const deleteAddresss = async (userId: string) => {
    const existingAddress = await prisma.address.findFirst({
        where: {
            userId,
            deletedAt: null,
        },
    });

    if (!existingAddress) {
        throw new AppError(status.NOT_FOUND, "Address not found");
    }

    return prisma.address.delete({
        where: { id: existingAddress.id },
    });
};

export const AddressService = {
    getAddresss,
    createAddresss,
    updateAddresss,
    deleteAddresss,
};
