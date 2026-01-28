import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { Ticket as TicketType } from "@kanban/shared"

interface TicketProps {
  ticket: TicketType
  onDelete: (id: number) => void
}

export function Ticket({ ticket, onDelete }: TicketProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ticket.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white p-3 rounded shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50 shadow-lg" : ""
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 text-sm">{ticket.title}</h4>
          {ticket.description && (
            <p className="text-gray-500 text-xs mt-1 line-clamp-2">
              {ticket.description}
            </p>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(ticket.id)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-gray-400 hover:text-red-500 text-sm flex-shrink-0"
          title="Delete ticket"
        >
          &times;
        </button>
      </div>
    </div>
  )
}
