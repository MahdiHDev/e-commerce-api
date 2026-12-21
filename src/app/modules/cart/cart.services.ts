import status from "http-status";
import { prisma } from "../../../lib/prisma";
import AppError from "../../errorHelpers/AppError";
import { resolveOrderItemImage } from "../orders/order.helpers";

// ------------------------------------------
// GET /cart
// ------------------------------------------

const getCart = async (userId: string) => {
    const cart = await prisma.cart.findUnique({
        where: { userId },
        include: {
            items: {
                include: {
                    variant: {
                        include: {
                            optionValues: {
                                include: {
                                    optionValue: {
                                        include: {
                                            images: {
                                                where: { isDeleted: false },
                                                orderBy: { position: "asc" },
                                            },
                                            option: {
                                                select: { name: true },
                                            },
                                        },
                                    },
                                },
                            },
                            product: {
                                select: {
                                    id: true,
                                    name: true,
                                    slug: true,
                                    images: {
                                        where: { isDeleted: false },
                                        orderBy: { position: "asc" },
                                        take: 1,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!cart) {
        return { items: [], subtotal: 0 };
    }

    const subtotal = cart.items.reduce(
        (sum, item) => sum + Number(item.variant.price) * item.quantity,
        0,
    );

    const items = cart.items.map(({ variant, ...item }) => ({
        ...item,
        image: resolveOrderItemImage({ variant }),
        variant: {
            id: variant.id,
            sku: variant.sku,
            price: Number(variant.price),
            compareAtPrice:
                variant.compareAtPrice === null
                    ? null
                    : Number(variant.compareAtPrice),
            stockQuantity: variant.stockQuantity,
            product: {
                id: variant.product.id,
                name: variant.product.name,
                slug: variant.product.slug,
            },
            options: variant.optionValues.map(({ optionValue }) => ({
                name: optionValue.option.name,
                value: optionValue.value,
            })),
        },
    }));

    return { ...cart, items, subtotal };
};

// ------------------------------------------
// POST /cart/items
// ------------------------------------------

const addItem = async (
    userId: string,
    payload: { variantId: string; quantity?: number },
) => {
    const { variantId } = payload;
    const quantity = payload.quantity ?? 1;

    // Check the variant exists and is in stock
    const variant = await prisma.productVariant.findFirst({
        where: {
            id: variantId,
            isDeleted: false,
            product: { isDeleted: false, status: "ACTIVE" },
        },
    });

    if (!variant) {
        throw new AppError(status.NOT_FOUND, "Product not available.");
    }

    // Get the user's cart, or create it
    const cart = await prisma.cart.upsert({
        where: { userId },
        update: {},
        create: { userId },
    });

    // If the item is already in the cart, add to its quantity
    const existing = await prisma.cartItem.findUnique({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
    });

    const newQuantity = (existing?.quantity ?? 0) + quantity;

    if (newQuantity > variant.stockQuantity) {
        throw new AppError(
            status.BAD_REQUEST,
            `Only ${variant.stockQuantity} left in stock.`,
        );
    }

    await prisma.cartItem.upsert({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
        update: { quantity: newQuantity },
        create: { cartId: cart.id, variantId, quantity },
    });

    return getCart(userId);
};

// ------------------------------------------
// PATCH /cart/items/:itemId
// ------------------------------------------

const updateItemQuantity = async (
    userId: string,
    itemId: string,
    quantity: number,
) => {
    const item = await prisma.cartItem.findFirst({
        where: { id: itemId, cart: { userId } },
        include: { variant: true },
    });

    if (!item) {
        throw new AppError(status.NOT_FOUND, "Cart item not found.");
    }

    if (quantity > item.variant.stockQuantity) {
        throw new AppError(
            status.BAD_REQUEST,
            `Only ${item.variant.stockQuantity} left in stock.`,
        );
    }

    await prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity },
    });

    return getCart(userId);
};

// ------------------------------------------
// DELETE /cart/items/:itemId
// ------------------------------------------

const removeItem = async (userId: string, itemId: string) => {
    const { count } = await prisma.cartItem.deleteMany({
        where: { id: itemId, cart: { userId } },
    });

    if (count === 0) {
        throw new AppError(status.NOT_FOUND, "Cart item not found.");
    }

    return getCart(userId);
};

// ------------------------------------------
// DELETE /cart
// ------------------------------------------

const clearCart = async (userId: string) => {
    await prisma.cartItem.deleteMany({
        where: { cart: { userId } },
    });

    return getCart(userId);
};

export const CartServices = {
    getCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
};
