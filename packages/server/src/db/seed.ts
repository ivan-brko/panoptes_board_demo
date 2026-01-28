import { db, schema } from "./index.js"
import { eq } from "drizzle-orm"

async function seed() {
  // Check if board already exists
  const existingBoard = await db.query.boards.findFirst()
  if (existingBoard) {
    console.log("Database already seeded!")
    return
  }

  // Create default board
  const [board] = await db
    .insert(schema.boards)
    .values({ name: "My Kanban Board" })
    .returning()

  console.log(`Created board: ${board.name}`)

  // Create default columns
  const columnNames = ["To Do", "In Progress", "Done"]
  for (let i = 0; i < columnNames.length; i++) {
    await db.insert(schema.columns).values({
      boardId: board.id,
      name: columnNames[i],
      position: i,
    })
  }

  console.log("Created columns: To Do, In Progress, Done")
  console.log("Seed completed!")
}

seed().catch(console.error)
