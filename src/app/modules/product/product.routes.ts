import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { upload } from "../../middleware/upload";
import { ProductController } from "./product.controller";

const router = Router();

router.get("/", ProductController.getAllProducts);

router.get(
    "/admin/all",
    checkAuth(UserRole.ADMIN),
    ProductController.getAllProductsForAdmin,
);

router.get(
    "/deleted",
    checkAuth(UserRole.ADMIN),
    ProductController.getDeletedProducts,
);

router.get("/slug/:slug", ProductController.getProductBySlug);
router.get("/:id", ProductController.getProductById);

router.post("/", upload.any(), ProductController.createProduct);

router.patch(
    "/:id",
    checkAuth(UserRole.ADMIN),
    upload.any(),
    ProductController.updateProduct,
);

router.patch(
    "/restore/:id",
    checkAuth(UserRole.ADMIN),
    ProductController.restoreProduct,
);

router.delete(
    "/:id",
    checkAuth(UserRole.ADMIN),
    ProductController.deleteProduct,
);

export const ProductRoutes: Router = router;
