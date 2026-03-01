import express from "express"
import dotenv from "dotenv"

import connect from "./db/connect.js"

import authRoutes from "./routes/auth.route.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(express.json())

app.use("/api/auth", authRoutes)

const startServer = async () => {
  await connect()  // wait for DB first
  app.listen(PORT, () => {
    console.log("Server is running on port:", PORT)
  })
}

startServer()