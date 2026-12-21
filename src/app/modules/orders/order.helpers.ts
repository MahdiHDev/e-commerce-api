export interface OrderItemImageInput {
    variant?: {
        optionValues?: Array<{
            optionValue?: {
                id: string;
                images?: Array<{
                    url: string;
                    position?: number;
                    isDeleted?: boolean;
                }>;
            };
        }>;
        product?: {
            images?: Array<{
                url: string;
                position?: number;
                isDeleted?: boolean;
            }>;
        };
    } | null;
}

export const resolveOrderItemImage = (
    item: OrderItemImageInput,
): string | null => {
    const groupedImages = (item.variant?.optionValues ?? [])
        .flatMap(({ optionValue }) => optionValue?.images ?? [])
        .filter((image) => image.isDeleted !== true)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));

    if (groupedImages[0]) {
        return groupedImages[0].url;
    }

    const productImage = (item.variant?.product?.images ?? [])
        .filter((image) => image.isDeleted !== true)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0];

    return productImage?.url ?? null;
};

export const addOrderItemImages = <T extends OrderItemImageInput>(
    items: T[] | null | undefined,
) =>
    (items ?? []).map(({ variant: _variant, ...item }) => ({
        ...item,
        image: resolveOrderItemImage({ variant: _variant ?? null }),
    }));
