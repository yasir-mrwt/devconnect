import pool from "./db.js";

export async function initializeDB():Promise<void> {
  try {
    await pool.query(`create extension if not exists pgcrypto;`);
    await pool.query(`create schema if not exists devconnect;`);
    await pool.query(`create table if not exists devconnect.users(
        id uuid primary key default gen_random_uuid(),
        email text not null unique,
        password text not null,
        refresh_token text default null,
        created_at timestamp default current_timestamp
      );`);

    await pool.query(`create table if not exists devconnect.posts(
        id uuid primary key default gen_random_uuid(),
        title text not null,
        content text not null,
        user_id uuid references devconnect.users(id),
        created_at timestamp default current_timestamp
      );`);

    await pool.query(`create table if not exists devconnect.comments(
            id uuid primary key default gen_random_uuid(),
            content text not null,
            user_id uuid references devconnect.users(id),
            post_id uuid references devconnect.posts(id),
            created_at timestamp default current_timestamp
);`);

    await pool.query(`create table if not exists devconnect.tags(
            id uuid primary key default gen_random_uuid(),
            name text not null unique
        );`);

    await pool.query(` create table if not exists devconnect.post_tags(
            id uuid primary key default gen_random_uuid(),
            post_id uuid references devconnect.posts(id),
            tag_id uuid references devconnect.tags(id));`);

    console.log("database initialized successfully");
  } catch (error: unknown) {
    if (error instanceof Error) {


      console.log("error while initializing database pls check logs", error.message);
    }
      throw error;
    }
  }