import app from "../server.js"
import connect from "../db/connect.js"

// vercel.json rewrites /api/* to /api/index?path=*, so the Express app can see
// the original route (Vercel does not expose a filesystem catch-all here).
let connectionPromise

export default async function handler(req, res) {
  const [, search = ""] = req.url.split("?")
  const path = new URLSearchParams(search).get("path")

  if (path) {
    req.url = `/api/${path}`
  }

  if (!connectionPromise) {
    connectionPromise = connect()
  }

  try {
    await connectionPromise
  } catch (error) {
    connectionPromise = undefined
    console.error("Database connection failed:", error.message)
    return res.status(500).json({ success: false, message: "Database unavailable." })
  }

  return app(req, res)
}
