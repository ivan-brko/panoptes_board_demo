import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"
import * as schema from "./schema.js"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const dbPath = join(__dirname, "../../../../data/kanban.db")
const sqlite = new Database(dbPath)
sqlite.pragma("journal_mode = WAL")

export const db = drizzle(sqlite, { schema })
export { schema }
