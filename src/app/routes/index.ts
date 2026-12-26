import type { Router as ExpressRouter } from "express";
import { Router } from "express";
import { AddressRoutes } from "../modules/address/address.routes";
import { AdminRoutes } from "../modules/admin/admin.routes";
import { AuthRoutes } from "../modules/auth/auth.routes";
import { BannerRoutes } from "../modules/banner/banner.routes";
import { BrandRoutes } from "../modules/brand/brand.routes";
import { CartRoutes } from "../modules/cart/cart.routes";
import { CategoryRoutes } from "../modules/categories/categories.routes";
import { CollectionRoutes } from "../modules/collection/collection.routes";
import { CouponsRoutes } from "../modules/coupons/coupons.routes";
import { OrdersRoutes } from "../modules/orders/orders.routes";
import { ProductRoutes } from "../modules/product/product.routes";
import { shippingRoutes } from "../modules/shipping/shipping.routes";

const routes: ExpressRouter = Router();

const moduleRoutes = [
    {
        path: "/address",
        route: AddressRoutes,
    },
    {
        path: "/admin",
        route: AdminRoutes,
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
        path: "/collections",
        route: CollectionRoutes,
    },
    {
        path: "/coupons",
        route: CouponsRoutes,
    },
    {
        path: "/brands",
        route: BrandRoutes,
    },
    {
        path: "/banners",
        route: BannerRoutes,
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
    {
        path: "/shipping",
        route: shippingRoutes,
    },
];

moduleRoutes.forEach((route) => routes.use(route.path, route.route));

export default routes;
