import type { OrderStatus } from "types";

export function resolveStatus(filledQty: number, totalQty: number): OrderStatus {
    if(filledQty === totalQty) return "filled";
    else if(filledQty === 0) return "resting";
    else return "partially_filled";
}

export let order_count = 0;

export function updateOrderCount(){
    order_count += 1;
}