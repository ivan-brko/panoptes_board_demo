import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const dbPath = join(__dirname, "../../../../data/kanban.db")
const sqlite = new Database(dbPath)
const db = drizzle(sqlite)

migrate(db, { migrationsFolder: join(__dirname, "../../drizzle") })

console.log("Migrations completed!")
sqlite.close()
