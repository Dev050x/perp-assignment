import type LinkedList from "dbly-linked-list";
import type BTree from "sorted-btree";

export type OrderStatus = "resting" | "partially_filled" | "filled" | "rejected" | "cancelled" | "close";

export type Order = {
    orderId: string,
    userId: string,
    symbol: string,
    side: "long" | "short",
    qty: number,
    margin: number,
    type: "limit" | "market",
    price: number,
    status: OrderStatus
};

export type RestingOrders = {
    availableQty: number,
    orders: LinkedList,     //type of Order
}

export type orderbook = {
    bids: Map<number, RestingOrders>,
    asks: Map<number, RestingOrders>,
    lastTradedPrice: number,
    indexPrice: number,
};

export type SortedPrices = {
    bids: BTree<number, number>, //price and qty
    asks: BTree<number, number>
}

export type BestPrices = BTree<string, SortedPrices>;

export type Position = {
    side: "long" | "short",
    qty: number,
    margin: number,
    liquidationPrice: number,
    averagePrice: number,
    pnl: number,
    userId: string,
    market: string,
};

export type UserDetails = {
    orders: Map<string, Order>, //orderId and order
    positions: Map<string, Position> // asset and position
}

export type Fill = {
    price: number,
    quantity: number,
    makerOrderId: string,
    makerUserId: string,
    takerUserId: string,
};

export type UserBalance = {
    availableBalance: number,
    lockedBalance: number
}

export type UserOrder = {
    userId: string,
    symbol: string,
    side: "long" | "short",
    type: "limit" | "market",
    price: number,
    quantity: number,
    leverage: number,
    postOnly: boolean,
    clientOrderId: string,
    margin: number,
}