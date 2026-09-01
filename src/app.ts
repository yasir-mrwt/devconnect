import express, { Application,Request,Response,NextFunction }  from "express";
import { initializeDB } from "./config/initDB.js";
import userRouter from "./routes/user.routes.js";
import postRouter from "./routes/post.routes.js";
import { globalErrorMiddleware } from "./middlewares/error.middleware.js";
import { AppError } from "./utils/AppError.js";

const app:Application = express();

app.use(express.json());
await initializeDB();

app.use("/api/v1/auth", userRouter);
app.use("/api/v1/posts", postRouter);

app.all("*path", (req:Request, res:Response, next:NextFunction) => {
  next(new AppError(`no match route found : ${req.originalUrl}`, 404));
});
app.use(globalErrorMiddleware);
export default app;
