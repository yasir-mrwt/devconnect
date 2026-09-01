import {z} from "zod";

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "post title cant be less than 3 charaters")
    .max(200, "post title cant be more than 200 characters"),
  content: z
    .string()
    .trim()
    .min(3, "post content cant be less than 10 characters"),
  tags: z.array(z.string()),
});

export type PostContract=z.infer<typeof postSchema>

export const deletePostIdSchema = z.object({
  id: z
    .string({ message: "post id is required" })
    .uuid({ message: "invalid id format , must be a valid uuid format id " }),
});
export type DeletePostSchemaContract=z.infer<typeof deletePostIdSchema>

export const commentSchema = z.object({
  comment: z
    .string({ message: "comment must be string " })
    .min(1, "comment must not be less than one character")
    .trim(),
});

export type CommentContract=z.infer<typeof commentSchema>