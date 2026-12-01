import { Router } from "express";
import { UserRole } from "../../../generated/enums";
import { checkAuth } from "../../middleware/auth";
import { OrdersController } from "./orders.controller";

const router = Router();
const authenticateUser = checkAuth(
    UserRole.USER,
    UserRole.ADMIN,
    UserRole.MODERATOR,
);

router.post("/", authenticateUser, OrdersController.createOrder);
router.get("/", authenticateUser, OrdersController.getOrders);
router.patch(
    "/:orderId/cancel",
    authenticateUser,
    OrdersController.cancelOrder,
);
router.get("/:orderId", authenticateUser, OrdersController.getOrder);

export const OrdersRoutes: Router = router;