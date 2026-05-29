import type { GetUserBalanceData } from "types/publisher";
import { UserManager } from "../store/user-manager";

export function getUserBalance(data: GetUserBalanceData) {
    console.log("incomging data: ", data);
    const userManager = UserManager.getInstance().getUserBalances(data.userId);
    console.log(userManager);
    if(!userManager) {
        return {
            msg: "user does not exist",
        }
    }
    return userManager;
}