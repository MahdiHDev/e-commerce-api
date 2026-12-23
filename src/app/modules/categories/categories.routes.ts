import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { upload } from "../../middleware/upload";
import { CategoryController } from "./categories.controller";

const router = Router();

router.get("/", CategoryController.getAllCategory);
router.get("/featured", CategoryController.getFeaturedCategories);
router.get(
    "/deleted",
    checkAuth(UserRole.ADMIN),
    CategoryController.getDeletedCategories,
);

router.get(
    "/featured/deleted",
    checkAuth(UserRole.ADMIN),
    CategoryController.getDeletedFeaturedCategories,
);

router.get(
    "/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.getCategoryById,
);

router.post(
    "/",
    checkAuth(UserRole.ADMIN),
    upload.fields([{ name: "categoryImg", maxCount: 1 }]),
    CategoryController.createCategory,
);

router.post(
    "/featured",
    checkAuth(UserRole.ADMIN),
    CategoryController.createFeaturedCategory,
);

router.patch(
    "/featured/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.updateBannerPositions,
);

router.patch(
    "/restore/featured/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.restoreFeaturedCategory,
);

router.patch(
    "/restore/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.restoreCategory,
);

router.patch(
    "/:id",
    checkAuth(UserRole.ADMIN),
    upload.fields([{ name: "categoryImg", maxCount: 1 }]),
    CategoryController.updateCategory,
);

router.delete(
    "/featured/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.deleteFeaturedCategory,
);

router.delete(
    "/:id",
    checkAuth(UserRole.ADMIN),
    CategoryController.deleteCategory,
);

export const CategoryRoutes: Router = router;
