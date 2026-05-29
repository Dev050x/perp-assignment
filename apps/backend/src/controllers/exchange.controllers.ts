import type { NextFunction, Request, Response } from "express";
import { getUserId } from "../utils/auth";
import { RedisManager } from "../store/redis-manager";
import { waitForEngineResponse } from "../utils/pending-response";
import { createOrderSchema, deleteOrderSchema, getOrderbookSchema, getOrdersSchema, getPositionSchema, getUserBalanceSchema } from "types/exchange";
import { sendValidationError } from "../utils/validation";

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
    const parsedBody = createOrderSchema.safeParse(req.body);

    if (!parsedBody.success) {
        res.status(400).json({
            success: false,
            msg: "Please Provide Proper Inputs",
        });
        return;
    }

    const correlationID = crypto.randomUUID();
    await RedisManager.getInstance().publishMessage({
        msg: "CreateOrder",
        data: {
            userId: parsedBody.data.userId,
            quantity: parsedBody.data.quantity,
            price: parsedBody.data.price,
            side: parsedBody.data.side,
            type: parsedBody.data.type,
            symbol: parsedBody.data.symbol,
            leverage: parsedBody.data.leverage,
            postOnly: parsedBody.data.postOnly,
            clientOrderId: parsedBody.data.clientOrderId
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    //@ts-ignore
    const data = response.data as Object;
    console.log("data: ", data);
    console.log("response", response.error);

    if (response.error) {
        res.status(200).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        ...data
    });

}

export const deleteOrder = async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const parsedBody = deleteOrderSchema.safeParse(req.query);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }

    const correlationID = crypto.randomUUID();

    await RedisManager.getInstance().publishMessage({
        msg: "CancelOrder",
        data: {
            userId,
            orderId: parsedBody.data.orderId
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);

    if (response.error) {
        res.status(400).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        msg: "Order Canelled",
        data: response.data,
    });

}

export const onrampUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const userId = getUserId(req);

    const correlationID = crypto.randomUUID();
    await RedisManager.getInstance().publishMessage({
        msg: "OnRamp",
        data: {
            userId
        },
        correlationID,
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    const data = response.data;

    res.status(200).json({
        msg: "Your wallet balance has been set up successfully.",
        data,
    })

}

export const initializeOrderbook = async (req: Request, res: Response, next: NextFunction) => {
    //TODO: need to protected by user
    const userId = getUserId(req);

    const correlationID = crypto.randomUUID();

    await RedisManager.getInstance().publishMessage({
        msg: "InitializeOrderBook",
        data: {
            userId
        },
        correlationID,
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    console.log("response: ", response);
    const data = response.data;

    res.status(200).json({
        msg: "Order books initialized succefully",
        markets: data,
    })

}

export const getPostiion = async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const parsedBody = getPositionSchema.safeParse(req.params);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }
    const correlationID = crypto.randomUUID();
    await RedisManager.getInstance().publishMessage({
        msg: "GetPosition",
        data: {
            userId,
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    //@ts-ignore
    const data = response.data as Object;
    console.log("data: ", data);
    console.log("response", response.error);

    if (response.error) {
        res.status(200).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        ...data
    });

}

export const getOrders = async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const correlationID = crypto.randomUUID();
    const parsedBody = getOrdersSchema.safeParse(req.params);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }


    await RedisManager.getInstance().publishMessage({
        msg: "GetOpenOrders",
        data: {
            userId,
            marketId: parsedBody.data.marketId

        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);

    if (response.error) {
        res.status(400).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        data: response.data,
    });
}

export const getOpenOrders = async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const parsedBody = getOrdersSchema.safeParse(req.params);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }

    const correlationID = crypto.randomUUID();

    await RedisManager.getInstance().publishMessage({
        msg: "GetOpenOrders",
        data: {
            userId,
            marketId: parsedBody.data.marketId

        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);

    if (response.error) {
        res.status(400).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        data: response.data,
    });
}

export const getFills = async (req: Request, res: Response) => {
    const userId = getUserId(req);
    const correlationID = crypto.randomUUID();

    await RedisManager.getInstance().publishMessage({
        msg: "GetFills",
        data: {
            userId,
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);

    if (response.error) {
        res.status(400).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        data: response.data,
    });
}


export const getOrderbook = async (req: Request, res: Response) => {
    const correlationID = crypto.randomUUID();
    const parsedBody = getOrderbookSchema.safeParse(req.params);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }

    await RedisManager.getInstance().publishMessage({
        msg: "GetOrderBook",
        data: {
            symbol: parsedBody.data.symbol,
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    //@ts-ignore
    const data = response.data as Object;
    console.log("data: ", data);
    console.log("response", response.error);

    if (response.error) {
        res.status(200).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        ...data
    });
}

export const getUserBalance = async (req: Request, res: Response) => {
    const correlationID = crypto.randomUUID();
    const parsedBody = getUserBalanceSchema.safeParse(req.params);

    if (!parsedBody.success) {
        sendValidationError(res, parsedBody.error);
        return;
    }

    await RedisManager.getInstance().publishMessage({
        msg: "GetUserBalance",
        data: {
            userId: parsedBody.data.userId,
        },
        correlationID
    });

    const response = await waitForEngineResponse(correlationID, 5000);
    //@ts-ignore
    const data = response.data as Object;
    console.log("data: ", data);
    console.log("response", response.error);

    if (response.error) {
        res.status(200).json({
            success: false,
            error: response.error ? response.error : "some user error",
        });
        return;
    }

    res.status(200).json({
        ...data
    });
}