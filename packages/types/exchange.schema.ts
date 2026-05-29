import z, { boolean, string, symbol } from "zod";

const PRECISION = 6;

function precisionString(precision: number) {
    return z.string().refine(
        value => {
            const [_, fraction = ""] = value.split(".")
            return fraction.length <= PRECISION;
        },
        { message: `Maximum Precision ${PRECISION} allowed in price` }
    );
}

export const createOrderSchema =
    z.object({
        userId: z.string(),
        symbol: z.string(),
        side: z.enum(["long", "short"]),
        type: z.enum(["limit", "market"]),
        price: z.number(),
        quantity: z.number(),
        leverage: z.number(),
        postOnly: z.boolean(),
        clientOrderId: z.string(),
    })


export const deleteOrderSchema = z.object({
    orderId: string(),
})

export const getPositionSchema = z.object({
    userId: string(),
})

export const getOrdersSchema = z.object({
    marketId: string(),
});

export const getOrderbookSchema = z.object({
    symbol: string(),
});

export const getUserBalanceSchema = z.object({
    userId: string(),
});