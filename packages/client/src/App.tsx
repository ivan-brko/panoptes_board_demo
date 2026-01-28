import { useEffect, useState } from "react"
import type { Board as BoardType } from "@kanban/shared"
import { Board } from "./components/Board"
import * as api from "./api/client"

function App() {
  const [board, setBoard] = useState<BoardType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBoard = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await api.getBoard(1)
      setBoard(data)
    } catch (err) {
      setError("Failed to load board. Is the server running?")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBoard()
  }, [])

  const handleMoveTicket = async (
    ticketId: number,
    columnId: number,
    position: number
  ) => {
    try {
      await api.moveTicket(ticketId, { columnId, position })
    } catch (err) {
      console.error("Failed to move ticket:", err)
      fetchBoard() // Refresh on error
    }
  }

  const handleCreateTicket = async (
    columnId: number,
    title: string,
    description?: string
  ) => {
    try {
      const newTicket = await api.createTicket({ columnId, title, description })
      if (board) {
        const updatedBoard = { ...board }
        const colIndex = updatedBoard.columns.findIndex(
          (col) => col.id === columnId
        )
        if (colIndex !== -1) {
          updatedBoard.columns[colIndex] = {
            ...updatedBoard.columns[colIndex],
            tickets: [...updatedBoard.columns[colIndex].tickets, newTicket],
          }
          setBoard(updatedBoard)
        }
      }
    } catch (err) {
      console.error("Failed to create ticket:", err)
    }
  }

  const handleDeleteTicket = async (id: number) => {
    try {
      await api.deleteTicket(id)
      if (board) {
        const updatedBoard = { ...board }
        updatedBoard.columns = updatedBoard.columns.map((col) => ({
          ...col,
          tickets: col.tickets.filter((t) => t.id !== id),
        }))
        setBoard(updatedBoard)
      }
    } catch (err) {
      console.error("Failed to delete ticket:", err)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500 text-lg">Loading board...</div>
      </div>
    )
  }

  if (error || !board) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-4">
            {error || "Board not found"}
          </div>
          <button
            onClick={fetchBoard}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen">
      <Board
        board={board}
        onBoardChange={setBoard}
        onMoveTicket={handleMoveTicket}
        onCreateTicket={handleCreateTicket}
        onDeleteTicket={handleDeleteTicket}
      />
    </div>
  )
}

export default App
