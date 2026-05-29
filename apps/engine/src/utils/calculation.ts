import type { Position } from "types";
import { PRECISION } from "./conversion";

const SCALE = 10n ** BigInt(PRECISION);

// export function calculateMargin(initialQty: number, remainQty: number, margin: number): number {
//     return (remainQty * margin) / initialQty;
// }

export function getStatus(initialQty: number, remainQty: number): "open" | "partiallyFilled" {
    if (initialQty === remainQty) {
        return "partiallyFilled";
    }
    return "open";
}

export function calculateLiquidationPrice(price: number, qty: number, leverage: number, side: "long" | "short") {
    console.log(`price ${price} qty: ${qty} margin: ${leverage} side: ${side}`);
    if (side === "long") {
        return price * (1 - 1 / leverage + 0.005) ;
    } else {
        return price * (1 + 1 / leverage - 0.005);
    }
}

export function calculateAveragePrice(prevPrice: number, prevQty: number, price: number, qty: number) {
    return ((prevPrice * prevQty) * (qty * price)) / (prevQty + qty);
}

export function calculateUnrealPnl(pos: Position, price:  number) {
    if (pos.side === "LONG") {
        return (price - pos.averagePrice) * pos.qty;
    } else {
        return (pos.averagePrice - price) * pos.qty;
    }
}

export function calculateMargin(notional: number, leverage: number) {
    return notional / leverage;
}