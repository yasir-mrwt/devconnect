import {
  registerUserService,
  loginUserService,
  saveRefreshTokenService,
  UserRefreshTokenSearchServices,
  logoutUserService,
} from "../services/user.services.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../services/auth.service.js";
import { catchAsync } from "../utils/catchAsync.js";
import { emailQueue } from "../queues/email.queue.js";

export const registerUserController = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await registerUserService(email, password);
  await emailQueue.add("Send-Email-notification", {
    email: result.email,
    type: "welcome",
  });

  return res.status(201).json({
    success: true,
    message: "Registration successful! Please check your email inbox folder.",
    data: result,
  });
});
export const loginUserController = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await loginUserService(email, password);

  const accessToken = await generateAccessToken(result.id, result.email);
  const refreshToken = await generateRefreshToken(result.id);
  await saveRefreshTokenService(refreshToken, result.id);
  return res.status(200).json({
    success: true,
    message: "user logged in successfully",
    data: {
      refresh_token: refreshToken,
      access_token: accessToken,
      user: result,
    },
  });
});

export const generateNewAccessTokenController = catchAsync(async (req, res) => {
  const refreshToken = req.body.refresh_token;
  const result = await UserRefreshTokenSearchServices(refreshToken);

  const newAccessToken = await generateAccessToken(result.id, result.email);
  return res.status(200).json({
    success: true,
    message: "new access token generated successfully",
    // Refresh responses should not echo the stored refresh token or session row.
    data: { newAccessToken },
  });
});
export const logoutuserController = catchAsync(async (req, res) => {
  const userId = req.user.id;
  const result = await logoutUserService(userId);

  return res.status(200).json({
    success: true,
    message: `user ${result.email} logged out successfully`,
  });
});
