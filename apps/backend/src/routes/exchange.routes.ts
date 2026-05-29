import { Router } from "express";
import { requireAuth } from "../utils/auth";
import { asyncHandler } from "../utils/async-handler";
import { createOrder, deleteOrder, getFills, getOpenOrders, getOrderbook, getOrders, getPostiion, getUserBalance, initializeOrderbook, onrampUser } from "../controllers/exchange.controllers";

export const exchangeRouter = Router();

exchangeRouter.post("/onramp", requireAuth, asyncHandler(onrampUser));
exchangeRouter.post("/orders", asyncHandler(createOrder));
exchangeRouter.post("/initialize", requireAuth, asyncHandler(initializeOrderbook));
exchangeRouter.delete("/order", requireAuth, asyncHandler(deleteOrder));
exchangeRouter.get("/orders/:marketId", requireAuth, asyncHandler(getOrders));
exchangeRouter.get("/orders/open/:marketId", requireAuth, asyncHandler(getOpenOrders));
exchangeRouter.get("/fills", requireAuth, asyncHandler(getFills));
exchangeRouter.get("/orderbook/:symbol", asyncHandler(getOrderbook));
exchangeRouter.get("/users/:userId/balance", asyncHandler(getUserBalance));
exchangeRouter.get("/users/:userId/positions", asyncHandler(getPostiion));

