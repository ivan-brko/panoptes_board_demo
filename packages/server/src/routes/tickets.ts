import { Hono } from "hono"
import { db, schema } from "../db/index.js"
import { eq, gt, gte, lt, and, sql } from "drizzle-orm"
import type {
  CreateTicketRequest,
  UpdateTicketRequest,
  MoveTicketRequest,
  Ticket,
} from "@kanban/shared"

const tickets = new Hono()

tickets.post("/", async (c) => {
  const body = await c.req.json<CreateTicketRequest>()

  // Get the max position in the column
  const maxPositionResult = await db
    .select({ maxPos: sql<number>`COALESCE(MAX(position), -1)` })
    .from(schema.tickets)
    .where(eq(schema.tickets.columnId, body.columnId))

  const newPosition = (maxPositionResult[0]?.maxPos ?? -1) + 1

  const [ticket] = await db
    .insert(schema.tickets)
    .values({
      columnId: body.columnId,
      title: body.title,
      description: body.description,
      position: newPosition,
    })
    .returning()

  const result: Ticket = {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description ?? undefined,
    position: ticket.position,
    columnId: ticket.columnId,
  }

  return c.json(result, 201)
})

tickets.patch("/:id", async (c) => {
  const id = parseInt(c.req.param("id"))
  const body = await c.req.json<UpdateTicketRequest>()

  const [ticket] = await db
    .update(schema.tickets)
    .set({
      title: body.title,
      description: body.description,
    })
    .where(eq(schema.tickets.id, id))
    .returning()

  if (!ticket) {
    return c.json({ error: "Ticket not found" }, 404)
  }

  const result: Ticket = {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description ?? undefined,
    position: ticket.position,
    columnId: ticket.columnId,
  }

  return c.json(result)
})

tickets.patch("/:id/move", async (c) => {
  const id = parseInt(c.req.param("id"))
  const body = await c.req.json<MoveTicketRequest>()

  const ticket = await db.query.tickets.findFirst({
    where: eq(schema.tickets.id, id),
  })

  if (!ticket) {
    return c.json({ error: "Ticket not found" }, 404)
  }

  const oldColumnId = ticket.columnId
  const oldPosition = ticket.position
  const newColumnId = body.columnId
  const newPosition = body.position

  if (oldColumnId === newColumnId) {
    // Moving within the same column
    if (oldPosition < newPosition) {
      // Moving down: shift items between old and new position up
      await db
        .update(schema.tickets)
        .set({ position: sql`${schema.tickets.position} - 1` })
        .where(
          and(
            eq(schema.tickets.columnId, oldColumnId),
            gt(schema.tickets.position, oldPosition),
            lt(schema.tickets.position, newPosition + 1)
          )
        )
    } else if (oldPosition > newPosition) {
      // Moving up: shift items between new and old position down
      await db
        .update(schema.tickets)
        .set({ position: sql`${schema.tickets.position} + 1` })
        .where(
          and(
            eq(schema.tickets.columnId, oldColumnId),
            gte(schema.tickets.position, newPosition),
            lt(schema.tickets.position, oldPosition)
          )
        )
    }
  } else {
    // Moving to a different column
    // Shift items in old column up
    await db
      .update(schema.tickets)
      .set({ position: sql`${schema.tickets.position} - 1` })
      .where(
        and(
          eq(schema.tickets.columnId, oldColumnId),
          gt(schema.tickets.position, oldPosition)
        )
      )

    // Shift items in new column down
    await db
      .update(schema.tickets)
      .set({ position: sql`${schema.tickets.position} + 1` })
      .where(
        and(
          eq(schema.tickets.columnId, newColumnId),
          gte(schema.tickets.position, newPosition)
        )
      )
  }

  // Update the ticket
  const [updated] = await db
    .update(schema.tickets)
    .set({
      columnId: newColumnId,
      position: newPosition,
    })
    .where(eq(schema.tickets.id, id))
    .returning()

  const result: Ticket = {
    id: updated.id,
    title: updated.title,
    description: updated.description ?? undefined,
    position: updated.position,
    columnId: updated.columnId,
  }

  return c.json(result)
})

tickets.delete("/:id", async (c) => {
  const id = parseInt(c.req.param("id"))

  const ticket = await db.query.tickets.findFirst({
    where: eq(schema.tickets.id, id),
  })

  if (!ticket) {
    return c.json({ error: "Ticket not found" }, 404)
  }

  // Delete the ticket
  await db.delete(schema.tickets).where(eq(schema.tickets.id, id))

  // Shift positions of remaining tickets in the column
  await db
    .update(schema.tickets)
    .set({ position: sql`${schema.tickets.position} - 1` })
    .where(
      and(
        eq(schema.tickets.columnId, ticket.columnId),
        gt(schema.tickets.position, ticket.position)
      )
    )

  return c.json({ success: true })
})

export default tickets
