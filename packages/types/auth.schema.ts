import z from "zod";

export const authSchema = z.object({
    username: z.string().min(5),
    password: z.string().min(5),
});



export const createUserSchema = z.object({
    userId: z.string(),
    initialBalance: z.number()
});

