import type { CreateUserData } from "types/publisher";
import { UserManager } from "../store/user-manager";

export function createUser(data: CreateUserData) {
    const userManager = UserManager.getInstance().initializeUserBalance(data.userId, data.initialBalance);
    return {
        userId: data.userId,
    }
}