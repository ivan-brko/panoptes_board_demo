export interface Board {
  id: number
  name: string
  columns: Column[]
}

export interface Column {
  id: number
  name: string
  position: number
  tickets: Ticket[]
}

export interface Ticket {
  id: number
  title: string
  description?: string
  position: number
  columnId: number
}

export interface CreateTicketRequest {
  columnId: number
  title: string
  description?: string
}

export interface UpdateTicketRequest {
  title?: string
  description?: string
}

export interface MoveTicketRequest {
  columnId: number
  position: number
}
