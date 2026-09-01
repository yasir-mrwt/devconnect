import {
  addCommentService,
  deleteCommentService,
  deletePostService,
  getAllCommentsService,
  getAllposts,
  getPostByTagService,
  insertPostWithTagsService,
} from "../services/post.services.js";
import { catchAsync } from "../utils/catchAsync.js";
import { postQueue } from "../queues/email.queue.js";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

export const insertPostTagController = catchAsync(async (req:Request, res:Response,next:NextFunction):Promise<void> => {
  const { title, content, tags } = req.body;
  if (!req.user) { 
    return next(new AppError("user not authenticated",401))
  }
  const userId = req.user.id;
  const result = await insertPostWithTagsService({ title, content, tags }, userId);
  if (result) {
    await postQueue.add("post-created", {
      postId: result.postId,
      title: title,
      content: content,
      type: "create-post",
    });


    res.status(201).json({
      success: true,
      message: "post inserted successfully",
      data: {
        ...result,
        id: result?.postId,
      },
    });
  }
});
export const getAllPostsController = catchAsync(async (req:Request, res:Response):Promise<void> => {
  let page = Number(req.query.page) || 1;
  let limit = Number(req.query.limit) || 10;
  // Normalize and cap pagination before values reach PostgreSQL.
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  limit = Math.min(limit, 100);
  const offset = (page - 1) * limit;
  const result = await getAllposts(limit, offset);

  res.status(200).json({
    success: true,
    message: "post fetched successfully according to the pagination",
    page,
    limit,
    data: result,
  });
});
//getting post through tag name function
export const getPostByTagController = catchAsync(async (req:Request, res:Response):Promise<void> => {
  const tagName = req.params.tagName;
  if (!tagName || tagName === null || typeof tagName !== "string") {
    throw new AppError("Invalid tag name", 401);
  }

  const result = await getPostByTagService(tagName);

   res.status(200).json({
    success: true,
    message: "posts fetch according to the params",
    data: result,
  });
});

//deleting a specific post for a specific user controller
export const deletePostController = catchAsync(async (req:Request, res:Response,next:NextFunction):Promise<void> => {
  const postId = String(req.params.id||req.params.postId);
  if (!req.user) { 
    return next(new AppError("user not authenticated",401))
  }
  const userId = req.user.id;
  const result = await deletePostService( userId,postId);

   res.status(200).json({
    success: true,
    message: `post id: ${postId} for user: ${userId} got deleted successfully`,
  });
});

//get post all comments
export const getPostAllCommentsController = catchAsync(async (req:Request, res:Response):Promise<void> => {
  const postId = String(req.params.id||req.params.postId);
  const result = await getAllCommentsService(postId);
   res.status(200).json({
    success: true,
    message: "comments fetched successfully",
    data: result,
  });
});

//adding comment to a post controller
export const addCommentController = catchAsync(async (req:Request, res:Response,next:NextFunction):Promise<void> => {
  const content = req.body.comment;
  if (!req.user) { 
    return next(new AppError("user unathenticated check it ",401))
  }
  const userId = req.user.id;
  const postId = String(req.params.id||req.params.postId);
  const result = await addCommentService(content, postId, userId);

   res.status(201).json({
    success: true,
    message: "comment added successfully",
    data: result,
  });
});

//controller to delete comment with a given id
export const deleteCommentController = catchAsync(async (req:Request, res:Response,next:NextFunction):Promise<void> => {
  const commentId = String(req.params.id||req.params.commentId);
   if (!req.user) { 
    return next(new AppError("user unathenticated check it ",401))
  }
  const userId = req.user.id;

  const result = await deleteCommentService(commentId, userId);

   res.status(200).json({
    success: true,
    message: `comment with id: ${commentId} deleted successfully`,
  });
});
