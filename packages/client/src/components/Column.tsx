import { useDroppable } from "@dnd-kit/core"
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import type { Column as ColumnType } from "@kanban/shared"
import { Ticket } from "./Ticket"
import { CreateTicketForm } from "./CreateTicketForm"
import { useState } from "react"

interface ColumnProps {
  column: ColumnType
  onCreateTicket: (columnId: number, title: string, description?: string) => void
  onDeleteTicket: (id: number) => void
}

export function Column({ column, onCreateTicket, onDeleteTicket }: ColumnProps) {
  const [isCreating, setIsCreating] = useState(false)

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", column },
  })

  return (
    <div
      className={`bg-gray-200 rounded-lg p-3 w-72 flex-shrink-0 flex flex-col max-h-full ${
        isOver ? "ring-2 ring-blue-400" : ""
      }`}
    >
      <h3 className="font-semibold text-gray-700 mb-3 px-1">
        {column.name}
        <span className="text-gray-400 text-sm font-normal ml-2">
          {column.tickets.length}
        </span>
      </h3>

      <div
        ref={setNodeRef}
        className="flex-1 overflow-y-auto min-h-[100px]"
      >
        <SortableContext
          items={column.tickets.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {column.tickets.map((ticket) => (
              <Ticket
                key={ticket.id}
                ticket={ticket}
                onDelete={onDeleteTicket}
              />
            ))}
          </div>
        </SortableContext>
      </div>

      <div className="mt-3">
        {isCreating ? (
          <CreateTicketForm
            columnId={column.id}
            onSubmit={(columnId, title, description) => {
              onCreateTicket(columnId, title, description)
              setIsCreating(false)
            }}
            onCancel={() => setIsCreating(false)}
          />
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="w-full text-left text-gray-500 hover:text-gray-700 text-sm py-2 px-2 rounded hover:bg-gray-300"
          >
            + Add ticket
          </button>
        )}
      </div>
    </div>
  )
}
