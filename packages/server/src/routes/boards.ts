import { Hono } from "hono"
import { db, schema } from "../db/index.js"
import { eq, asc } from "drizzle-orm"
import type { Board, Column } from "@kanban/shared"

const boards = new Hono()

boards.get("/:id", async (c) => {
  const id = parseInt(c.req.param("id"))

  const board = await db.query.boards.findFirst({
    where: eq(schema.boards.id, id),
  })

  if (!board) {
    return c.json({ error: "Board not found" }, 404)
  }

  const columnsData = await db.query.columns.findMany({
    where: eq(schema.columns.boardId, id),
    orderBy: [asc(schema.columns.position)],
  })

  const ticketsData = await db.query.tickets.findMany({
    orderBy: [asc(schema.tickets.position)],
  })

  const columns: Column[] = columnsData.map((col) => ({
    id: col.id,
    name: col.name,
    position: col.position,
    tickets: ticketsData
      .filter((t) => t.columnId === col.id)
      .map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description ?? undefined,
        position: t.position,
        columnId: t.columnId,
      })),
  }))

  const result: Board = {
    id: board.id,
    name: board.name,
    columns,
  }

  return c.json(result)
})

export default boards
