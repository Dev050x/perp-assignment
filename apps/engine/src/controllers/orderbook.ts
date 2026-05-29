import { SerializableUserBalances } from "../utils/serialize";
import type { CancelOrderData, CancelOrderType, CreateOrderData, EngineRequest, GetPositionData } from "types/publisher";
import { PRECISION, toBigInt, toString } from "../utils/conversion";
import { OrderBookManager } from "../store/orderbook-manager";
import type { Fill, OrderStatus, UserOrder } from "types";
import { UserManager } from "../store/user-manager";
import { order_count, resolveStatus, updateOrderCount } from "../utils/utility";
import { calculateMargin } from "../utils/calculation";

// export function OnRamp(data: EngineRequest) {
//     const userBalance = UserManager.getInstance().initializeUserBalance(data.data.userId);
//     const serializeUserBalance = SerializableUserBalances(userBalance);
//     return {
//         userBalance: serializeUserBalance,
//     }
// }


export function CreateOrder(data: CreateOrderData) {
    const orderbookManager = OrderBookManager.getInstance();
    const userManager = UserManager.getInstance();
    const margin = calculateMargin(data.price * data.quantity, data.leverage);
    const userOrder: UserOrder = { ...data, margin };
    const orderId = `order-${order_count}`;
    let remainQty = 0;
    let filledQty = 0;
    let fills: Fill[] = [];
    let locked_margin = 0;
    let released_margin = 0;
    let margin_response = {
        locked: locked_margin,
        used: locked_margin,
        released: 0
    }
    let cancelledQty = 0;
    updateOrderCount();

    if (!userManager.hasEnoughBalance(userOrder.userId, margin, "USDC") || userOrder.postOnly) {
        const reason = (userOrder.postOnly ? "post-only" : "rejected");
        return {
            orderId,
            status: reason,
            reason: "margin",
            fills: fills,
            remainingQuantity: remainQty,
            cancelledQuantity: userOrder.quantity,
            margin: margin_response
        }
    }

    userManager.lockUserBalance(userOrder.userId, "USDC", margin);

    remainQty = orderbookManager.matchOrder(userOrder, orderId);
    filledQty = userOrder.quantity - remainQty;
    const status: OrderStatus = resolveStatus(filledQty, data.quantity);
    fills = (status === "resting" ? [] : orderbookManager.getUserFillsByOrderId(orderId)!);

    if (status !== "filled" || userOrder.type === "market") {
        orderbookManager.updateOrderBook(userOrder, remainQty, orderId);
    }
    if (userOrder.type === "market") {
        cancelledQty = remainQty;
        locked_margin = (filledQty * userOrder.margin) / userOrder.quantity;
        released_margin = margin - locked_margin;
    } else {
        locked_margin = margin;
        released_margin = 0;
    }
    margin_response = {
        locked: locked_margin,
        used: locked_margin,
        released: 0
    };
    userManager.addUserOrder(userOrder, orderId, status);
    const order = userManager.getUserOrder(data.userId, orderId)!;
    const reason = "optional reason";
    return {
        orderId,
        status,
        reason,
        fills: fills,
        remainingQuantity: remainQty,
        cancelledQuantity: cancelledQty,
        margin: margin_response
    }
}

export function CancelOrder(data: CancelOrderData) {
    const orderbookManager = OrderBookManager.getInstance();
    const userManager = UserManager.getInstance();
    orderbookManager.cancelOrder(data.userId, data.orderId);
    const order = userManager.getUserOrder(data.userId, data.orderId)!;
    return {
        order,
    }
}

export function InitializeOrderBook(data: EngineRequest) {
    return OrderBookManager.getInstance().initializeOrderBooks();
}



