import crypto from "crypto"
import bcryptjs from "bcryptjs"

import { User } from "../models/user.model.js"
import AppError from "../utils/AppError.js"
import generateTokenAndSetCookie from "../utils/generateTokenAndSetCookie.js"
import { sendVerificationEmail, sendWelcomeEmail, sendPasswordResetEmail, sendPasswordChangeSuccessfulEmail } from "../mailtrap/mailtrap.api.js"

// Only send fields the client needs. Without this, the verification/reset
// tokens and the password hash would be serialized into API responses.
const sanitizeUser = (user) => {
  const plain = user.toObject ? user.toObject() : { ...user }
  delete plain.password
  delete plain.verificationToken
  delete plain.verificationTokenExpiresAt
  delete plain.resetPasswordToken
  delete plain.resetPasswordTokenExpiresAt
  return plain
}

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

    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] Verification code for ${user.email}: ${verificationToken}`)
    }

    // A mail outage should not turn a successful signup into a 500.
    try {
      await sendVerificationEmail(user.email, verificationToken)
    } catch (mailError) {
      console.error("Verification email failed (user was still created):", mailError.message)
    }

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      user: sanitizeUser(user),
      // Opt-in demo mode: lets a deployed demo complete the verify step without
      // a mail provider. Never enable this on a real deployment.
      ...(process.env.DEMO_MODE === "true" ? { verificationCode: verificationToken } : {})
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

    try {
      await sendWelcomeEmail(user.email, user.name)
    } catch (mailError) {
      console.error("Welcome email failed (email was still verified):", mailError.message)
    }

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

    try {
      await sendPasswordResetEmail(email, `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`)
    } catch (mailError) {
      console.error("Password reset email failed (token was still issued):", mailError.message)
    }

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

    try {
      await sendPasswordChangeSuccessfulEmail(user.email)
    } catch (mailError) {
      console.error("Password change email failed (password was still updated):", mailError.message)
    }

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
      user: sanitizeUser(user)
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