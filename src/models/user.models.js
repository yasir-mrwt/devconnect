import pool from "../config/db.js";

export async function registerUser(email, password) {
  try {
    const result = await pool.query(
      `insert into devconnect.users(email,password) 
        values($1,$2) returning id,email,created_at;`,
      [email, password],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while registering user", error);
    throw error;
  }
}

export async function checkUser(email) {
  try {
    // Internal auth lookup: callers must return a safe user object without these secrets.
    const result = await pool.query(
      `select id,email,password,refresh_token,created_at from devconnect.users where email=$1`,
      [email],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while checking user", error);
    throw error;
  }
}

export async function saveRefreshToken(refreshToken, userId) {
  try {
    const result = await pool.query(
      `update devconnect.users set refresh_token=$1 where id=$2 returning id,email,refresh_token,created_at;`,
      [refreshToken, userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while saving refresh token", error);
    throw error;
  }
}

export async function userRefreshTokenSearch(refreshToken) {
  try {
    const result = await pool.query(
      `select id, email, refresh_token,created_at from devconnect.users where refresh_token = $1;`,
      [refreshToken],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while searching refresh token", error);
    throw error;
  }
}

export async function logoutUser(userId) {
  try {
    const result = await pool.query(
      `update devconnect.users set refresh_token=null where id=$1 and refresh_token is not null returning id,email,refresh_token,created_at;`,
      [userId],
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("error while logout user", error);
    throw error;
  }
}
