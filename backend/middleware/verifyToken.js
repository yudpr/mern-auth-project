import jwt from "jsonwebtoken"

import AppError from "../utils/AppError.js"

const verifyToken = async (req, res, next) => {
  try {
    const { token } = req.cookies
    if (!token) {
      throw new AppError("Unauthorized: No token provided.", 401)
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    req.userId = decoded.userId

    next()

  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Invalid or expired token." })
    }

    console.error("Error in verifyToken:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}

export default verifyToken