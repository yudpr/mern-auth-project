import mongoose from "mongoose"

const connect = async () => {
  try {
    const c = await mongoose.connect(process.env.MONGO_URI)
    console.log(`MongoDB Connected: ${c.connection.host}`)
  } catch (error) {
    console.log(`Connection Error to MongoDB: ${error.message}`)
    process.exit(1) //an expression that terminates Node.js process, with status code of 1 (error). 0 status code is success.
  }
}

export default connect