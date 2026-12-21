import { prisma } from "../../../lib/prisma";
import { CloudinaryService } from "../../../services/cloudinary";
import { UploadFile } from "../../../services/cloudinary/cloudinary.interface";
import { CloudinaryFolders } from "../../config/cloudinary.folders";
import AppError from "../../errorHelpers/AppError";

const getBannerImages = async () => {
    return await prisma.bannerImage.findMany({
        where: { isDeleted: false },
        orderBy: { position: "asc" },
        select: {
            id: true,
            url: true,
            position: true,
        },
    });
};

const createBanner = async (files?: Record<string, UploadFile[]>) => {
    const bannerFiles = files?.bannerImages ?? [];

    if (bannerFiles.length === 0) {
        throw new AppError(400, "At least one banner image is required.");
    }

    const lastBannerImage = await prisma.bannerImage.findFirst({
        where: { isDeleted: false },
        orderBy: { position: "desc" },
        select: { position: true },
    });
    const firstPosition = (lastBannerImage?.position ?? -1) + 1;

    const uploadedImages: {
        file: UploadFile;
        position: number;
        secureUrl: string;
        publicId: string;
    }[] = [];

    try {
        for (const [index, file] of bannerFiles.entries()) {
            const uploaded = await CloudinaryService.upload(file, {
                folder: CloudinaryFolders.banner.bannerImage,
            });

            uploadedImages.push({
                file,
                position: firstPosition + index,
                secureUrl: uploaded.secure_url,
                publicId: uploaded.public_id,
            });
        }

        return await prisma.$transaction(
            uploadedImages.map(({ file, position, secureUrl, publicId }) =>
                prisma.bannerImage.create({
                    data: {
                        url: secureUrl,
                        urlName: file.originalname,
                        publicId,
                        type: file.mimetype,
                        position,
                    },
                }),
            ),
        );
    } catch (error) {
        await Promise.all(
            uploadedImages.map(({ publicId }) =>
                CloudinaryService.delete(publicId),
            ),
        );
        throw error;
    }
};

const updateBannerPositions = async (positions: number[]): Promise<void> => {
    const bannerImages = await prisma.bannerImage.findMany({
        orderBy: { position: "asc" },
    });

    if (positions.length !== bannerImages.length) {
        throw new AppError(
            400,
            "Provide one position for each existing banner image.",
        );
    }

    const updates = bannerImages.map((bannerImage, index) => {
        const position = positions[index];

        if (position === undefined) {
            throw new AppError(
                400,
                "Provide one position for each existing banner image.",
            );
        }

        return prisma.bannerImage.update({
            where: { id: bannerImage.id },
            data: { position },
        });
    });

    await prisma.$transaction(updates);
};

const deleteBannerImage = async (bannerImageId: string): Promise<void> => {
    const bannerImage = await prisma.bannerImage.findUnique({
        where: { id: bannerImageId },
    });

    if (!bannerImage) {
        throw new AppError(404, "Banner image not found.");
    }

    await CloudinaryService.delete(bannerImage.publicId);

    await prisma.bannerImage.delete({
        where: { id: bannerImageId },
    });

    const remainingBannerImages = await prisma.bannerImage.findMany({
        orderBy: { position: "asc" },
    });

    await prisma.$transaction(
        remainingBannerImages.map((image, position) =>
            prisma.bannerImage.update({
                where: { id: image.id },
                data: { position },
            }),
        ),
    );
};

export const bannerService = {
    getBannerImages,
    createBanner,
    updateBannerPositions,
    deleteBannerImage,
};
