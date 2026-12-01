import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { AddressController } from "./address.controller";

const router = Router();

router.get(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    AddressController.getAddress,
);

router.post(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    AddressController.createAddress,
);

router.patch(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    AddressController.updateAddress,
);

router.delete(
    "/",
    checkAuth(UserRole.USER, UserRole.ADMIN, UserRole.MODERATOR),
    AddressController.deleteAddress,
);

export const AddressRoutes: Router = router;