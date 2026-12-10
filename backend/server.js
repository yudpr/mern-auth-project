import "dotenv/config"
import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"

import connect from "./db/connect.js"
import authRoutes from "./routes/auth.route.js"

const app = express()
const PORT = process.env.PORT || 5000

// The frontend calls the API with credentials (HTTP-only cookie), so the
// origin must be explicit and credentials must be enabled. In production the
// frontend proxies /api through its own origin, so this mainly covers local dev.
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}))
app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRoutes)

const startServer = async () => {
  try {
    await connect()  // wait for DB first
    app.listen(PORT, () => {
      console.log("Server is running on port:", PORT)
    })
  } catch (error) {
    console.error("Could not start server:", error.message)
    process.exit(1)
  }
}

// On Vercel this module is imported by a serverless handler, which owns the
// lifecycle. Locally (and on a long-running host) it starts the listener.
if (process.env.VERCEL !== "1") startServer()

export default app