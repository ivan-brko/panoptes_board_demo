import type {
  Board,
  Ticket,
  CreateTicketRequest,
  UpdateTicketRequest,
  MoveTicketRequest,
} from "@kanban/shared"

const API_BASE = "/api"

export async function getBoard(id: number): Promise<Board> {
  const response = await fetch(`${API_BASE}/boards/${id}`)
  if (!response.ok) {
    throw new Error("Failed to fetch board")
  }
  return response.json()
}

export async function createTicket(data: CreateTicketRequest): Promise<Ticket> {
  const response = await fetch(`${API_BASE}/tickets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error("Failed to create ticket")
  }
  return response.json()
}

export async function updateTicket(
  id: number,
  data: UpdateTicketRequest
): Promise<Ticket> {
  const response = await fetch(`${API_BASE}/tickets/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error("Failed to update ticket")
  }
  return response.json()
}

export async function moveTicket(
  id: number,
  data: MoveTicketRequest
): Promise<Ticket> {
  const response = await fetch(`${API_BASE}/tickets/${id}/move`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error("Failed to move ticket")
  }
  return response.json()
}

export async function deleteTicket(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/tickets/${id}`, {
    method: "DELETE",
  })
  if (!response.ok) {
    throw new Error("Failed to delete ticket")
  }
}
