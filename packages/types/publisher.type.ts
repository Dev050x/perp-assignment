export type EngineRequest = OnRampType | CreateOrderType | InitializeOrderbookType | CancelOrderType | GetPositionType | GetOpenOrders | GetOrders | GetFills | CreateUserType | GetOrderbook | GetUserBalance ; 

export type OnRampType = {
    msg: "OnRamp",
    correlationID: string,
    data: {
        userId: string,
    }
};

export type CreateOrderType = {
    msg: "CreateOrder",
    correlationID: string,
    data: CreateOrderData,
}

export type CreateUserType = {
    msg: "CreateUser",
    correlationID: string,
    data: CreateUserData,
}

export type CreateUserData = {
    userId: string,
    initialBalance: number,
}

export type CancelOrderType = {
    msg: "CancelOrder",
    correlationID: string,
    data: CancelOrderData
}

export type CancelOrderData = {
    userId: string,
    orderId: string,
}

export type GetPositionType = {
    msg: "GetPosition",
    correlationID: string,
    data: GetPositionData
}

export type GetPositionData = {
    userId: string,
}

export type GetOrders = {
    msg: "GetOrders",
    correlationID: string,
    data: GetOpenOrdersData,
}

export type GetOpenOrders = {
    msg: "GetOpenOrders",
    correlationID: string,
    data: GetOpenOrdersData,
}

export type GetOpenOrdersData = {
    userId: string,
    marketId: string
}

export type GetFills = {
    msg: "GetFills",
    correlationID: string,
    data: GetFillsData
}

export type GetFillsData = {
    userId: string,
}

export type GetOrderbook = {
    msg: "GetOrderBook",
    correlationID: string,
    data: GerOrderbookData
}

export type GerOrderbookData = {
    symbol: string,
}


export type GetUserBalance = {
    msg: "GetUserBalance",
    correlationID: string,
    data: GetUserBalanceData
}

export type GetUserBalanceData = {
    userId: string
}


export type GetOrdersData = {
    userId: string,
    marketId: string
}

export type CreateOrderData = {
    userId: string,
    symbol: string,
    side: "long" | "short",
    type: "limit" | "market",
    price: number,
    quantity: number,
    leverage: number,
    postOnly: boolean,
    clientOrderId: string,
}

export type InitializeOrderbookType = {
    msg: "InitializeOrderBook",
    correlationID: string,
    data: {
        userId: string,
    }
}

