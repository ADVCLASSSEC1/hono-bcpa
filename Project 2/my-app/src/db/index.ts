import "dotenv/config"
import { createClient } from "@libsql/client"
import { drizzle } from "drizzle-orm/libsql"

const dbUrl = process.env.DB_FILE_NAME
if (!dbUrl) {
  throw new Error("Missing DB_FILE_NAME environment variable")
}

const client = createClient({ url: dbUrl })
export const db = drizzle({ client })
