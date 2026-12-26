import { Router } from "express";
import { UserRole } from "../../../generated/browser";
import { checkAuth } from "../../middleware/auth";
import { CouponsController } from "./coupons.controller";

const router = Router();

router.get(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CouponsController.getAllCoupons,
);

router.get(
    "/deleted",
    checkAuth(UserRole.ADMIN, UserRole.MODERATOR),
    CouponsController.getDeletedCoupons,
);

router.get(
    "/:id",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    CouponsController.getCouponById,
);

router.post("/", checkAuth(UserRole.ADMIN), CouponsController.createCoupon);

router.patch(
    "/restore/:id",
    checkAuth(UserRole.ADMIN),
    CouponsController.restoreCoupon,
);

router.patch("/:id", checkAuth(UserRole.ADMIN), CouponsController.updateCoupon);

router.delete(
    "/:id",
    checkAuth(UserRole.ADMIN),
    CouponsController.deleteCoupon,
);

router.post(
    "/validate",
    checkAuth(UserRole.ADMIN, UserRole.MODERATOR, UserRole.USER),
    CouponsController.validateCoupon,
);

export const CouponsRoutes: Router = router;
