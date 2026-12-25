import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { shippingController } from "./shipping.controller";

const router = Router();

router.get("/", shippingController.getShippingSettings);

router.patch(
    "/",
    checkAuth(UserRole.ADMIN),
    shippingController.updateShippingSettings,
);

export const shippingRoutes: Router = router;
