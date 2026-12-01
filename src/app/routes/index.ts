import type { Router as ExpressRouter } from "express";
import { Router } from "express";
import { AuthRoutes } from "../modules/auth/auth.routes";
import { AddressRoutes } from "../modules/address/address.routes";
import { BrandRoutes } from "../modules/brand/brand.routes";
import { CartRoutes } from "../modules/cart/cart.routes";
import { CategoryRoutes } from "../modules/categories/categories.routes";
import { OrdersRoutes } from "../modules/orders/orders.routes";
import { ProductRoutes } from "../modules/product/product.routes";

const routes: ExpressRouter = Router();

const moduleRoutes = [
    {
        path: "/address",
        route: AddressRoutes,
    },
    {
        path: "/auth",
        route: AuthRoutes,
    },
    {
        path: "/categories",
        route: CategoryRoutes,
    },
    {
        path: "/brands",
        route: BrandRoutes,
    },
    {
        path: "/product",
        route: ProductRoutes,
    },
    {
        path: "/cart",
        route: CartRoutes,
    },
    {
        path: "/orders",
        route: OrdersRoutes,
    },
];

moduleRoutes.forEach((route) => routes.use(route.path, route.route));

export default routes;
