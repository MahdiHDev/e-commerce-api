import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { CartControllers } from "./cart.controller";

const router = Router();

router.get(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CartControllers.getCart,
);

router.post(
    "/items",
    checkAuth(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR),
    CartControllers.addItem,
);
router.patch(
    "/items/:itemId",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CartControllers.updateItemQuantity,
);
router.delete(
    "/items/:itemId",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CartControllers.removeItem,
);
router.delete(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CartControllers.clearCart,
);

export const CartRoutes: Router = router;
