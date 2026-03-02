import crypto from "crypto"
import bcryptjs from "bcryptjs"

import { User } from "../models/user.model.js"
import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js"

export const signup = async (req, res) => {
  const { email, password, name } = req.body
  try {
    if (!email || !password || !name) {
      throw new Error("All fields are required.")
    }

    const userAlreadyExist = await User.findOne({ email })
    if (userAlreadyExist) {
      throw new Error("User already exist.")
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

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      user: {
        ...user._doc,
        password: null
      }
    })

  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message
    })
  }
}

export const login = async (req, res) => {
  res.send("login route")
}

export const logout = async (req, res) => {
  res.send("logout route")
}