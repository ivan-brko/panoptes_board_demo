import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { cors } from "hono/cors"
import boards from "./routes/boards.js"
import tickets from "./routes/tickets.js"

const app = new Hono()

app.use(
  "/api/*",
  cors({
    origin: "http://localhost:5173",
    allowMethods: ["GET", "POST", "PATCH", "DELETE"],
  })
)

app.route("/api/boards", boards)
app.route("/api/tickets", tickets)

app.get("/", (c) => c.text("Kanban Board API"))

const port = 3001
console.log(`Server running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})
