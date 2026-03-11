import crypto from "crypto"
import bcryptjs from "bcryptjs"

import { User } from "../models/user.model.js"
import AppError from "../utils/AppError.js"
import generateTokenAndSetCookie from "../utils/generateTokenAndSetCookie.js"
import { sendVerificationEmail, sendWelcomeEmail, sendPasswordResetEmail, sendPasswordChangeSuccessfulEmail } from "../mailtrap/mailtrap.api.js"

export const signup = async (req, res) => {
  const { email, password, name } = req.body
  try {
    if (!email || !password || !name) {
      throw new AppError("All fields are required.", 400)
    }

    const userAlreadyExist = await User.findOne({ email })
    if (userAlreadyExist) {
      throw new AppError("User already exist.", 409)
    }

    const hashedPassword = await bcryptjs.hash(password, 10)

    const verificationToken = crypto.randomInt(100000, 999999).toString()

    const user = new User({
      email,
      password: hashedPassword,
      name,
      verificationToken,
      verificationTokenExpiresAt: Date.now() + 1000 * 60 * 60 * 24 //24 hours
    })

    await user.save()

    generateTokenAndSetCookie(res, user._id)
    
    await sendVerificationEmail(user.email, verificationToken)

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      user: {
        ...user.toObject(),
        password: undefined
      }
    })

  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in signup route:\n", error)
    res.status(500).json({ 
        success: false, 
        message: "Internal Server Error."
      })
  }
}

export const verifyEmail = async (req, res) => {
  const { code } = req.body
  try {
    const user = await User.findOne({
      verificationToken: code,
      verificationTokenExpiresAt: { $gt: Date.now() }
    })

    if (!user) {
      throw new AppError("Invalid or expired verification code.", 400)
    }

    user.isVerified = true
    user.verificationToken = undefined
    user.verificationTokenExpiresAt = undefined
    await user.save()

    await sendWelcomeEmail(user.email, user.name)

    res.status(200).json({
      success: true,
      message: "Email verified successfully.",
      user: {
        ...user.toObject(),
        password: undefined
      }
    })
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in verify-email route:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}

export const login = async (req, res) => {
  const { email, password } = req.body
  try {
    const user = await User.findOne({ email })

    if (!user) {
      throw new AppError("Invalid credentials.", 400)
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password)

    if (!isPasswordValid) {
      throw new AppError("Invalid credentials.", 400)
    }

    user.lastLogin = new Date()
    await user.save()

    generateTokenAndSetCookie(res, user._id)

    res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      user: {
        ...user.toObject(),
        password: undefined
      }
    })
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in login route:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}

export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
  })
  res.status(200).json({
    success: true,
    message: "Logged out successfully."
  })
}

export const forgotPassword = async (req, res) => {
  const { email } = req.body
  try {
    const user = await User.findOne({ email })

    if (!user) {
      throw new AppError("Invalid credentials.", 400)
    }

    const resetPasswordToken = crypto.randomBytes(20).toString("hex")
    const resetPasswordTokenExpiresAt = Date.now() + 1000 * 60 * 60 * 1 // 1 hour

    user.resetPasswordToken = resetPasswordToken
    user.resetPasswordTokenExpiresAt = resetPasswordTokenExpiresAt
    await user.save()

    await sendPasswordResetEmail(email, `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`)

    res.status(200).json({
      success: true,
      message: "Password reset link successfully sent to your email."
    })
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in forgot-password route:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}

export const resetPassword = async (req, res) => {
  const { token } = req.params
  const { password } = req.body
  try {
    const user = await User.findOne({ 
      resetPasswordToken: token,
      resetPasswordTokenExpiresAt: { $gt: Date.now() }
    })

    if (!user) {
      throw new AppError("Invalid or expired reset token.", 400)
    }
    
    const hashedPassword = await bcryptjs.hash(password, 10)

    user.password = hashedPassword
    user.resetPasswordToken = undefined
    user.resetPasswordTokenExpiresAt = undefined
    await user.save()

    await sendPasswordChangeSuccessfulEmail(user.email)

    res.status(200).json({
      success: true,
      message: "Password successfully changed"
    })
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in reset-password route:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}

export const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password") //user ommits password field entirely
    if (!user) {
      throw new AppError("User not found.", 404)
    }

    res.status(200).json({
      success: true,
      user
    })
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.code).json({ 
        success: false, 
        message: error.message
      })
    }

    console.error("Error in check-auth route:\n", error)
    res.status(500).json({ 
      success: false, 
      message: "Internal Server Error."
    })
  }
}