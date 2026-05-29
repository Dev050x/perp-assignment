import type { GetPositionData } from "types/publisher";
import { UserManager } from "../store/user-manager";

export function GetPosition(data: GetPositionData) {
    const userManager = UserManager.getInstance();
    const userPositions = userManager.getUserPositions(data.userId);
    if(userPositions.keys()) {
        return {
            userPositions
        };
    }
    else {
        return {
            msg: "user does not have any open position for this asset",
        }
    }
}
