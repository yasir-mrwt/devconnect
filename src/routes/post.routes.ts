import {
  insertPostTagController,
  getAllPostsController,
  getPostByTagController,
  deletePostController,
  addCommentController,
  deleteCommentController,
  getPostAllCommentsController,
} from "../controllers/posts.controller.js";
import { authmiddleware } from "../middlewares/auth.middleware.js";
import { Router } from "express";
import {
  postValidation,
  deletePostIdValidation,
  commentValidation,
} from "../middlewares/validation.middleware.js";
import { globalLimit } from "../middlewares/rateLimiter.middleware.js";

const postRouter:Router = Router();

postRouter.post(
  "/",
  authmiddleware,
  globalLimit,
  postValidation,
  insertPostTagController,
);
postRouter.get("/", getAllPostsController);
postRouter.get("/tags/:tagName", getPostByTagController);
postRouter.delete(
  "/:id",
  authmiddleware,
  deletePostIdValidation,
  deletePostController,
);

postRouter.get("/comments/:id", getPostAllCommentsController);
postRouter.post(
  "/:id/comments",
  authmiddleware,
  deletePostIdValidation,
  commentValidation,
  addCommentController,
);

postRouter.delete(
  "/comments/:id",
  authmiddleware,
  deletePostIdValidation,
  deleteCommentController,
);
export default postRouter;
