import type { GetOpenOrdersData, GetOrdersData } from "types/publisher";
import { UserManager } from "../store/user-manager";
import type { Order } from "types";


export function getOrders(data: GetOrdersData) {
    const userOrders = UserManager.getInstance().getUserOrders(data.userId)!;
    const userAssetOrders:Record<string, string|number>[] = [];

    userOrders.forEach((order:Order, _orderId) => {
        if (order.symbol === data.marketId) {
            userAssetOrders.push(order);
        }
    });

    if (userAssetOrders.length === 0) {
        return {
            response: "user does not have any open position for this asset",
        }
    }
    return {
        orders: userAssetOrders,
    }

}   

export function getOpenOrders(data: GetOpenOrdersData) {
    const userOrders = UserManager.getInstance().getUserOrders(data.userId)!;
    const userAssetOrders:Record<string,string | number>[] = [];

    userOrders.forEach((order:Order, _orderId) => {
        if (order.symbol === data.marketId && order.status === "resting") {
            userAssetOrders.push((order));
        }
    });

    if (userAssetOrders.length === 0) {
        return {
            response: "user does not have any open position for this asset",
        }
    }
    return {
        orders: userAssetOrders,
    }
}
