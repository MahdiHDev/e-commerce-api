import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { upload } from "../../middleware/upload";
import { BannerController } from "./banner.controller";

const router = Router();

router.get("/", BannerController.getBannerImages);

router.patch(
    "/positions",
    checkAuth(UserRole.ADMIN),
    BannerController.updateBannerPositions,
);

router.post(
    "/",
    checkAuth(UserRole.ADMIN),
    upload.fields([{ name: "bannerImages" }]),
    BannerController.createBanner,
);

router.delete(
    "/:bannerImageId",
    checkAuth(UserRole.ADMIN),
    BannerController.deleteBannerImage,
);

export const BannerRoutes: Router = router;
