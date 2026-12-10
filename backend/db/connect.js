import mongoose from "mongoose"

const connect = async () => {
  try {
    const c = await mongoose.connect(process.env.MONGO_URI)
    console.log(`MongoDB Connected: ${c.connection.host}`)
  } catch (error) {
    console.log(`Connection Error to MongoDB: ${error.message}`)
    // Throw instead of exiting so serverless handlers can return a response.
    throw error
  }
}

export default connect