import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { AdminController } from "./admin.controller";

const router = Router();

router.use(checkAuth(UserRole.ADMIN));

router.get("/users", AdminController.getAllUsers);
router.patch("/users/:userId", AdminController.updateUser);
router.get("/orders", AdminController.getAllOrders);
router.patch("/orders/:orderId/status", AdminController.updateOrderStatus);
router.get("/dashboard", AdminController.getDashboardStats);

export const AdminRoutes: Router = router;
