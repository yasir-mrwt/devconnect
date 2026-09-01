import z from "zod";

export const registerUserSchema = z.object({
  email: z
    .string()
    .email("invalid email format")
    .trim()
    .max(100, "email cannot be greater than 100 characters"),
  password: z
    .string()
    .min(5, "password cannot be smaller than 5 characters")
    .max(100, "password cannot be greater than 100 characters"),
});

export type RegisterUserContract=z.infer<typeof registerUserSchema>

export const refreshTokenSchema = z.object({
  refresh_token: z
    .string({ message: "refresh token is required" })
    .trim()
    .min(1, { message: "refresh token cannot be empty" }),
});

export type RefreshTokenContract=z.infer<typeof refreshTokenSchema>
