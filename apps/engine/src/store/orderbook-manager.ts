import type { Fill, Order, orderbook, Position, SortedPrices, UserOrder } from "types";
import { supported_asset, UserManager } from "./user-manager";
import BTree from "sorted-btree";
import { calculateMargin } from "../utils/calculation";
import LinkedList from "dbly-linked-list";

const temp = "divpatel";
export class OrderBookManager {
    private static instance: OrderBookManager;
    private orderbooks: Map<string, orderbook>;
    private bestPrices: Map<string, SortedPrices>;
    private Fills: Fill[];
    private fillsByUserId: Map<string, Fill[]>;
    private fillsByOrderId: Map<string, Fill[]>;


    private constructor() {
        this.orderbooks = new Map();
        this.Fills = [];
        this.bestPrices = new Map();
        this.fillsByOrderId = new Map();
        this.fillsByUserId = new Map();
        this.initializeOrderBooks();
    }

    public static getInstance() {
        if (!this.instance) {
            this.instance = new OrderBookManager();
        }
        return this.instance;
    }

    public getOrderbook(symbol: string) {
        if (!this.orderbooks.get(symbol)) {
            console.log("orderbook does not exist for this asset");
            throw new Error("orderbook does not exist for this asset");
        }
        return this.orderbooks.get(symbol);
    }

    public getBestPriceOfAsset(symbol: string) {
        if (!this.bestPrices.get(symbol)) {
            throw new Error("Best prices does not exist for this symbol");
        }
        return this.bestPrices.get(symbol);
    }

    public getFills() {
        return this.Fills;
    }

    public getOrderbooks() {
        return this.orderbooks;
    }

    public getBestPrices() {
        return this.bestPrices;
    }

    public getUserFillsByUserId(userId: string) {
        if (!this.fillsByUserId.get(userId)) throw new Error("Fills does not exist for this users");
        return this.fillsByUserId.get(userId);
    }

    public getUserFillsByOrderId(orderId: string) {
        if (!this.fillsByOrderId.get(orderId)) throw new Error("Fills does not exist for this order");
        return this.fillsByOrderId.get(orderId);
    }

    // public getsymbolPrice(userId: string, slippage: string, side: "long" | "short", symbol: string) {
    //     const bestPrice = this.getBestPriceOfAsset(symbol)!;
    //     if(side == "long" ) {
    //         const bestBids = bestPrice.bids;
    //         for(const [key,value] of bestBids.entries()) {
    //             return key + =  (slippage/ 100n * 10_000_000n;
    //         }
    //     }
    //     if(side == "short" ) {
    //         const bestAsks = bestPrice.asks;
    //         for(const [key,value] of bestAsks.entries()) {
    //             return key + =  toBigInt(slippage/ 100n * 10_000_000n;
    //         }
    //     }
    // }

    public initializeOrderBooks() {
        for (const asset of supported_asset) {
            if (!this.orderbooks.get(asset)) {
                this.orderbooks.set(asset, {
                    bids: new Map(),
                    asks: new Map(),
                    lastTradedPrice: 0,
                    indexPrice: 0
                });

                this.bestPrices.set(asset, {
                    bids: new BTree(),
                    asks: new BTree()
                });
            }
        };
        return [...this.orderbooks.keys()];
    }

    public addAsset(asset: string) {
        if (this.orderbooks.get(asset)) {
            throw new Error("orderbook already exists for this asset");
        }
        this.orderbooks.set(asset, {
            bids: new Map(),
            asks: new Map(),
            lastTradedPrice: 0,
            indexPrice: 0
        });
    }

    public createFillforUser(fill: Fill, userId: string, orderId: string) {
        if (!this.fillsByUserId.get(userId)) {
            this.fillsByUserId.set(userId, []);
        }
        this.fillsByUserId.get(userId)?.push(fill);
        if (!this.fillsByOrderId.get(orderId)) {
            this.fillsByOrderId.set(orderId, []);
        }
        this.fillsByOrderId.get(orderId)?.push(fill);
    }

    public matchOrder(data: UserOrder, orderId: string): number {
        return (data.side === "long" ? this.matchLongOrder(data, orderId) : this.matchShortOrder(data, orderId));
    }

    public matchLongOrder(data: UserOrder, orderId: string): number {
        const orderbook = this.getOrderbook(data.symbol)!;
        const asks = orderbook.asks;
        const bestPrices = this.getBestPriceOfAsset(data.symbol)?.asks!;
        let qty = data.quantity
        const price = data.price!;
        let averagePrice = 0;
        let prevQty = 0;
        const sorted_prices = [...bestPrices.keys()];
        for (let i = 0; i < sorted_prices.length; i++) {
            const p = sorted_prices[i]!;
            console.log("chaning price: ", p);
            if (p > price || qty === 0) {
                break;
            }
            const ask = asks.get(p)!;
            const availableQty = ask.availableQty;
            const orders = ask.orders;

            while (!orders.isEmpty() && qty !== 0) {
                console.log("right now filling qty: ", qty);
                const order = orders.getHeadNode()?.getData()! as Order;
                const filledQty = order.qty > qty ? qty : order.qty;
                const fill = {
                    price: p,
                    quantity: filledQty,
                    makerOrderId: order.orderId,
                    makerUserId: order.userId,
                    takerUserId: data.userId,
                };
                this.Fills.push(fill);
                this.createFillforUser(fill, order.userId, order.orderId);
                this.createFillforUser(fill, data.userId, orderId);
                ask.availableQty -= filledQty;
                bestPrices.set(p, bestPrices.get(p)! - filledQty);
                order.qty -= filledQty;
                qty -= filledQty;
                averagePrice = ((averagePrice * prevQty) + (filledQty * p)) / (prevQty + filledQty);
                prevQty = filledQty;

                //status(order)
                (order.qty === 0 ? order.status === "filled" : order.status = "partially_filled");
                const user_order = UserManager.getInstance().getUserOrder(order.userId, order.orderId)!;
                user_order.status = order.status;

                UserManager.getInstance().createUserPosition(order.userId, p, data.symbol, filledQty, "short", order.margin);

                (ask.availableQty === 0 ? asks.delete(p) : null);
                (bestPrices.get(p) === 0 ? bestPrices.delete(p) : null);
                (order.qty === 0 ? orders.removeFirst() : null);
                console.log("After filling qty", qty);

            }
        }

        if (data.quantity !== qty) {
            UserManager.getInstance().createUserPosition(data.userId, averagePrice, data.symbol, data.quantity - qty, "long", data.margin);
        }
        return qty;
    }

    public matchShortOrder(data: UserOrder, orderId: string): number {
        const orderbook = this.getOrderbook(data.symbol)!;
        const bids = orderbook.bids;
        const bestPrices = this.getBestPriceOfAsset(data.symbol)?.bids!;
        let qty = data.quantity;
        const price = data.price!;
        let averagePrice = 0;
        let prevQty = 0;

        for (const [p, q] of bestPrices.entriesReversed()) {
            if (p < price || qty === 0) {
                break;
            }
            const bid = bids.get(p)!;
            const availableQty = bid.availableQty;
            const orders = bid.orders;

            while (orders.getHeadNode() && qty) {
                const order = orders.getHeadNode()?.getData()! as Order;
                const filledQty = order.qty > qty ? qty : order.qty;
                const fill = {
                    price: p,
                    quantity: filledQty,
                    makerOrderId: order.orderId,
                    makerUserId: order.userId,
                    takerUserId: data.userId,
                };
                this.Fills.push(fill);
                this.createFillforUser(fill, order.userId, order.orderId);
                this.createFillforUser(fill, data.userId, orderId);
                bid.availableQty -= filledQty;
                bestPrices.set(p, bestPrices.get(p)! - filledQty);
                order.qty -= filledQty;
                qty -= filledQty;
                averagePrice = ((averagePrice * prevQty) + (filledQty * p)) / (prevQty + filledQty);
                prevQty = filledQty;

                //status(order)
                (order.qty === 0 ? order.status === "filled" : order.status = "partially_filled");
                const user_order = UserManager.getInstance().getUserOrder(order.userId, order.orderId)!;
                user_order.status = order.status;
                console.log(`we're creating the position for user ${order.userId} at average price ${p} and qty ${filledQty} with margin ${order.margin}`);
                UserManager.getInstance().createUserPosition(order.userId, p, data.symbol, filledQty, "long", order.margin);

                (bid.availableQty === 0 ? bids.delete(p) : null);
                (bestPrices.get(p) === 0 ? bestPrices.delete(p) : null);
                (order.qty === 0 ? orders.removeFirst() : null);
                console.log("After filling qty", qty);
            }

        }

        if (data.quantity !== qty) {
            console.log(`we're create the position for user ${data.userId} at average price ${averagePrice} and qty ${data.quantity - qty} with margin ${data.margin}`);
            UserManager.getInstance().createUserPosition(data.userId, averagePrice, data.symbol, data.quantity - qty, "short", data.margin);
        }

        return qty;
    }

    public cancelOrder(userId: string, orderId: string) {
        const order = UserManager.getInstance().getUserOrder(userId, orderId);
        if (!order) {
            throw new Error("Order does not exists");
        }
        (order.side === "long" ? this.cancelBid(order) : this.cancelAsk(order));
    }

    public cancelBid(order: Order) {
        const bids = OrderBookManager.getInstance().getOrderbook(order.symbol)!.bids;
        const bestPrices = this.getBestPriceOfAsset(order.symbol)!.bids;

        const bid = bids.get(order.price)!;
        const index = bid.orders.indexOf(order);
        if (index !== -1) {
            bid.orders.removeAt(index);
            bid.availableQty -= order.qty;
            bid.availableQty === 0 ? bids.delete(order.price) : null;

            bestPrices.set(order.price, bestPrices.get(order.price)! - order.qty!);
            (bestPrices.get(order.price) === 0 ? bestPrices.delete(order.price) : null);

            const userDetail = UserManager.getInstance().getUser(order.userId)!;
            userDetail.orders.get(order.orderId)!.status = "cancelled";
            const userAssetBalance = UserManager.getInstance().getUserBalances(order.userId)!["USDC"]!;
            userAssetBalance.availableBalance += order.margin;
            userAssetBalance.lockedBalance -= order.margin;
        }
    }

    public cancelAsk(order: Order) {
        const asks = OrderBookManager.getInstance().getOrderbook(order.symbol)!.asks;
        const bestPrices = this.getBestPriceOfAsset(order.symbol)!.asks;

        const ask = asks.get(order.price)!;
        const index = ask.orders.indexOf(order);
        if (index !== -1) {
            ask.orders.removeAt(index);
            ask.availableQty -= order.qty;
            ask.availableQty === 0 ? asks.delete(order.price) : null;

            bestPrices.set(order.price, bestPrices.get(order.price)! - order.qty!);
            (bestPrices.get(order.price) === 0 ? bestPrices.delete(order.price) : null);

            const userDetail = UserManager.getInstance().getUser(order.userId)!;
            userDetail.orders.get(order.orderId)!.status = "cancelled";
            const userAssetBalance = UserManager.getInstance().getUserBalances(order.userId)!["USDC"]!;
            userAssetBalance.availableBalance += order.margin;
            userAssetBalance.lockedBalance -= order.margin;
        }
    }

    public updateOrderBook(data: UserOrder, remainQty: number, orderId: string) {
        return (data.side === "long" ? this.updateBids(data, remainQty, orderId) : this.updateAsks(data, remainQty, orderId));
    }

    public updateBids(data: UserOrder, remaingQty: number, orderId: string) {
        const bids = this.getOrderbook(data.symbol)!.bids!;
        const bestPrices = this.getBestPriceOfAsset(data.symbol)!.bids!;
        const price = data.price!;
        const initialQty = data.quantity;
        const bid = bids.get(price);
        const newOrder = {
            orderId,
            userId: data.userId,
            symbol: data.symbol,
            side: "long",
            qty: remaingQty,
            margin: calculateMargin(initialQty, remaingQty= data.margin),
            type: "limit",
            price: price,
            status: initialQty === remaingQty ? "open" : "partiallyFilled"
        };

        if (bid && bestPrices.get(price)) {
            bid.availableQty += remaingQty;
            bid.orders.insert(newOrder);
            bestPrices.set(price, bestPrices.get(price)! + remaingQty);
        } else {
            const orders = new LinkedList();
            const addOrder = orders.insert(newOrder);
            bids.set(price, {
                availableQty: remaingQty,
                orders,
            });
            bestPrices.set(price, remaingQty);
        }
        console.log("orderbook: ", this.orderbooks.get(data.symbol));

        this.getOrderbook(data.symbol)?.bids.forEach(bid => {
            console.log("total qty; ", bid.availableQty);
            console.log("orders: ", bid.orders.toArray());
        })

    }

    public updateAsks(data: UserOrder, remaingQty: number, orderId: string) {
        const asks = this.getOrderbook(data.symbol)!.asks!;
        const bestPrices = this.getBestPriceOfAsset(data.symbol)!.asks!;
        const price =  data.price!;
        const initialQty = data.quantity;
        const ask = asks.get(price);
        const newOrder = {
            orderId,
            userId: data.userId,
            symbol: data.symbol,
            side: "short",
            qty: remaingQty,
            margin: calculateMargin(initialQty, remaingQty= data.margin),
            type: "limit",
            price: price,
            status: initialQty === remaingQty ? "open" : "partiallyFilled"
        };

        if (ask && bestPrices.get(price)) {
            ask.availableQty += remaingQty;
            ask.orders.insert(newOrder);
            bestPrices.set(price, bestPrices.get(price)! + remaingQty);
        } else {
            const orders = new LinkedList();
            const addOrder = orders.insert(newOrder);
            asks.set(price, {
                availableQty: remaingQty,
                orders,
            });
            bestPrices.set(price, remaingQty);
        }
    }

}
