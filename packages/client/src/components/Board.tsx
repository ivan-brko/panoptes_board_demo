import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import { useState } from "react"
import type { Board as BoardType, Ticket as TicketType } from "@kanban/shared"
import { Column } from "./Column"
import { Ticket } from "./Ticket"

interface BoardProps {
  board: BoardType
  onBoardChange: (board: BoardType) => void
  onMoveTicket: (ticketId: number, columnId: number, position: number) => void
  onCreateTicket: (columnId: number, title: string, description?: string) => void
  onDeleteTicket: (id: number) => void
}

export function Board({
  board,
  onBoardChange,
  onMoveTicket,
  onCreateTicket,
  onDeleteTicket,
}: BoardProps) {
  const [activeTicket, setActiveTicket] = useState<TicketType | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const findColumn = (ticketId: number) => {
    return board.columns.find((col) =>
      col.tickets.some((t) => t.id === ticketId)
    )
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const column = findColumn(active.id as number)
    const ticket = column?.tickets.find((t) => t.id === active.id)
    if (ticket) {
      setActiveTicket(ticket)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as number
    const overId = over.id

    const activeColumn = findColumn(activeId)
    if (!activeColumn) return

    let overColumn: typeof activeColumn | undefined

    // Check if dropping over a column
    if (typeof overId === "string" && overId.startsWith("column-")) {
      const columnId = parseInt(overId.replace("column-", ""))
      overColumn = board.columns.find((col) => col.id === columnId)
    } else {
      // Dropping over a ticket
      overColumn = findColumn(overId as number)
    }

    if (!overColumn || activeColumn.id === overColumn.id) return

    // Move ticket to new column (optimistic update)
    const updatedBoard = { ...board }
    const newColumns = updatedBoard.columns.map((col) => ({
      ...col,
      tickets: [...col.tickets],
    }))

    const activeColIndex = newColumns.findIndex(
      (col) => col.id === activeColumn.id
    )
    const overColIndex = newColumns.findIndex((col) => col.id === overColumn!.id)

    const ticketIndex = newColumns[activeColIndex].tickets.findIndex(
      (t) => t.id === activeId
    )
    const [movedTicket] = newColumns[activeColIndex].tickets.splice(
      ticketIndex,
      1
    )

    // Update ticket's columnId
    movedTicket.columnId = overColumn.id

    // If dropping over a ticket, insert at that position
    if (typeof overId === "number") {
      const overTicketIndex = newColumns[overColIndex].tickets.findIndex(
        (t) => t.id === overId
      )
      newColumns[overColIndex].tickets.splice(overTicketIndex, 0, movedTicket)
    } else {
      // Dropping over column itself, add to end
      newColumns[overColIndex].tickets.push(movedTicket)
    }

    // Update positions
    newColumns[activeColIndex].tickets.forEach((t, i) => (t.position = i))
    newColumns[overColIndex].tickets.forEach((t, i) => (t.position = i))

    updatedBoard.columns = newColumns
    onBoardChange(updatedBoard)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTicket(null)

    if (!over) return

    const activeId = active.id as number
    const overId = over.id

    const activeColumn = findColumn(activeId)
    if (!activeColumn) return

    let overColumn: typeof activeColumn | undefined
    let overTicketIndex = -1

    if (typeof overId === "string" && overId.startsWith("column-")) {
      const columnId = parseInt(overId.replace("column-", ""))
      overColumn = board.columns.find((col) => col.id === columnId)
    } else {
      overColumn = findColumn(overId as number)
      if (overColumn) {
        overTicketIndex = overColumn.tickets.findIndex(
          (t) => t.id === overId
        )
      }
    }

    if (!overColumn) return

    const activeTicketIndex = activeColumn.tickets.findIndex(
      (t) => t.id === activeId
    )

    if (activeColumn.id === overColumn.id) {
      // Reordering within the same column
      if (typeof overId === "number" && activeId !== overId) {
        const newTickets = arrayMove(
          activeColumn.tickets,
          activeTicketIndex,
          overTicketIndex
        )

        const updatedBoard = { ...board }
        const colIndex = updatedBoard.columns.findIndex(
          (col) => col.id === activeColumn.id
        )
        updatedBoard.columns[colIndex] = {
          ...updatedBoard.columns[colIndex],
          tickets: newTickets.map((t, i) => ({ ...t, position: i })),
        }

        onBoardChange(updatedBoard)
        onMoveTicket(activeId, overColumn.id, overTicketIndex)
      }
    } else {
      // Moving to a different column
      const position =
        overTicketIndex >= 0 ? overTicketIndex : overColumn.tickets.length
      onMoveTicket(activeId, overColumn.id, position)
    }
  }

  return (
    <div className="h-full p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{board.name}</h1>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100%-4rem)]">
          {board.columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              onCreateTicket={onCreateTicket}
              onDeleteTicket={onDeleteTicket}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTicket && (
            <Ticket ticket={activeTicket} onDelete={() => {}} />
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
