import { DataSource } from "typeorm";
import * as dotenv from "dotenv";
import * as path from "path";
dotenv.config();

const isProduction = __dirname.includes("dist");
const entityPath = isProduction
  ? path.join(__dirname, "../../**/*.entity.js")
  : path.join(__dirname, "../../**/*.entity.ts");

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DATABASE_HOST || "localhost",
  port: parseInt(process.env.DATABASE_PORT || "5432"),
  username: process.env.DATABASE_USER || "postgres",
  password: process.env.DATABASE_PASSWORD || "password",
  database: process.env.DATABASE_NAME || "creditveto",
  entities: [entityPath],
  migrations: [__dirname + "/database/migrations/*.{ts,js}"],
  synchronize: true,
  logging: process.env.NODE_ENV === "development",
  ssl: false,
  extra: {
    max: 20,
    connectionTimeoutMillis: 30000,
    idleTimeoutMillis: 30000,
  },
});
