import express from "express"
import dotenv from "dotenv"

import connect from "./db/connect.js"

import authRoutes from "./routes/auth.route.js"

dotenv.config()

const app = express()

app.get("/", (req, res) => {
  res.send("Hello World!")
})

app.use("/api/auth", authRoutes)

const startServer = async () => {
  await connect()  // wait for DB first
  app.listen(3000, () => {
    console.log("Server is running on port 3000.")
  })
}

startServer()