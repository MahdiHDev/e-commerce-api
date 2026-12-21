import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { CollectionController } from "./collection.controller";

const router = Router();

router.get("/", CollectionController.getAllCollections);
router.get(
    "/admin/all",
    checkAuth(UserRole.ADMIN),
    CollectionController.getAllCollectionsForAdmin,
);
router.get(
    "/admin/:id",
    checkAuth(UserRole.ADMIN),
    CollectionController.getCollectionByIdForAdmin,
);
router.get("/slug/:slug", CollectionController.getCollectionBySlug);
router.get("/:id/products", CollectionController.getCollectionProducts);
router.get("/:id", CollectionController.getCollectionById);

router.post(
    "/",
    checkAuth(UserRole.ADMIN),
    CollectionController.createCollection,
);
router.post(
    "/:id/products",
    checkAuth(UserRole.ADMIN),
    CollectionController.addProductsToCollection,
);

router.patch(
    "/:id",
    checkAuth(UserRole.ADMIN),
    CollectionController.updateCollection,
);

router.delete(
    "/:id/products/:productId",
    checkAuth(UserRole.ADMIN),
    CollectionController.removeProductFromCollection,
);
router.delete(
    "/:id",
    checkAuth(UserRole.ADMIN),
    CollectionController.deleteCollection,
);

export const CollectionRoutes: Router = router;
