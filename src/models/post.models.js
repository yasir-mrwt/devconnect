import pool from "../config/db.js";
export async function insertPost(client, title, content, userId) {
  try {
    const result = await client.query(
      `insert into devconnect.posts(title,content,user_id) values($1,$2,$3)  returning *;`,
      [title, content, userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while inserting post", error.message);
    throw error;
  }
}
export async function insertTag(client, name) {
  try {
    const response = await client.query(
      `insert into devconnect.tags(name) values($1) on conflict(name) do update set name=excluded.name returning *;`,
      [name],
    );
    return response.rows[0] || null;
  } catch (error) {
    console.error("error while inserting tag", error.message);
    throw error;
  }
}
export async function insertPostTags(client, post_id, tag_id) {
  try {
    const result = await client.query(
      `insert into devconnect.post_tags(post_id,tag_id) values($1,$2) returning *;`,
      [post_id, tag_id],
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error("error while inserting post tag", error.message);
    throw error;
  }
}
export async function getPostWithCommentsCount(limit, offset) {
  try {
    const result = await pool.query(
      `SELECT 
        p.id, 
        p.title, 
        p.content, 
        p.created_at,
        u.email AS author_email, --  1. Grab the user's email from joined table
        COUNT(c.id) AS total_comments --  2. Count how many comments match this post ID
      FROM devconnect.posts p
      LEFT JOIN devconnect.users u ON p.user_id = u.id --  3. Link user table
      LEFT JOIN devconnect.comments c ON p.id = c.post_id --  4. Link comments table
      GROUP BY p.id, u.email --  5. Squash duplicates back into single post IDs
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2; --  6. Safe variable injection constraints
`,
      [limit, offset],
    );
    return result.rows;
  } catch (error) {
    console.error("error while getting all posts", error);
    throw error;
  }
}
export async function getPostByTagsFilter(tagName) {
  try {
    const result = await pool.query(
      `
      select
      p.title as post_title,
      p.content as content,
      p.id as post_id,
      p.created_at as creation_data,
      t.name as tag_name
      from devconnect.posts p
      inner join devconnect.post_tags pt on p.id=pt.post_id
      inner join devconnect.tags t on pt.tag_id=t.id
      where t.name=$1
      order by p.created_at desc;`,
      [tagName],
    );
    return result.rows;
  } catch (error) {
    console.error("error while getting post by tag name ", error.message);
    throw error;
  }
}

//while deleting post firstly we need to remove the post link from post_tags so no tag refer to that post again
export async function deletePostTags(client, postId) {
  try {
    const result = await client.query(
      `delete from devconnect.post_tags where post_id=$1;`,
      [postId],
    );
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
//delete post from post tables
export async function deletePost(client, id, userId) {
  try {
    const result = await client.query(
      `delete from devconnect.posts where id=$1 and user_id=$2 returning *;`,
      [id, userId],
    );
    return result.rows || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
//check if the post belongs to the current user or not
export async function getPostOwner(client, id) {
  try {
    const result = await client.query(
      ` select user_id from devconnect.posts where id=$1;`,
      [id],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
//we must delete childern of the parent first when we are deleting the parent
export async function deleteCommentForPost(client, postId) {
  try {
    const result = await client.query(
      `delete from devconnect.comments where post_id=$1;`,
      [postId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(
      "error while deleting a comment linked to a specific post",
      error.message,
    );
    throw error;
  }
}

//model for adding comment on a post
export async function addCommentToPost(content, postId, userId) {
  try {
    const result = await pool.query(
      `insert into devconnect.comments (content,post_id,user_id) 
      values($1,$2,$3) returning *;`,
      [content, postId, userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
//check if post exists or not
export async function checkPost(postid) {
  try {
    const result = await pool.query(
      `select id from devconnect.posts where id=$1;`,
      [postid],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

//get all comments on a post
export async function getAllComments(postId) {
  try {
    const result = await pool.query(
      `select * from devconnect.comments where post_id=$1;`,
      [postId],
    );
    return result.rows;
  } catch (error) {
    throw error;
  }
}

//delete post comment using comment id
export async function deleteComment(commentId, userId) {
  try {
    const result = await pool.query(
      `delete from devconnect.comments where id=$1 and user_id=$2 returning *;`,
      [commentId, userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

//check if comment exists or not
export async function checkComment(commentId) {
  try {
    const result = await pool.query(
      `select id, user_id from devconnect.comments where id=$1;`,
      [commentId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
