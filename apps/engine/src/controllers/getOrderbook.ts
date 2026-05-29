import type { GerOrderbookData } from "types/publisher";
import { OrderBookManager } from "../store/orderbook-manager";

export function getOrderBook(data: GerOrderbookData) {
    const orderbook = OrderBookManager.getInstance().getOrderbook(data.symbol);
    if (!orderbook) {
        return {
            msg: "orderbook doesn not exist"
        }
    }
    return orderbook
}