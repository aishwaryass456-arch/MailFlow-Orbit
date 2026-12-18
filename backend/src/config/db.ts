
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "mailflow",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: "Z",

  // Required for MySQL 8 caching_sha2_password authentication
  enableKeepAlive: true,
  ssl: undefined,
  allowPublicKeyRetrieval: true,
});

export default db;
