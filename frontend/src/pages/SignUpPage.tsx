import { useState } from "react"
import { motion } from "framer-motion"
import { Lock, Mail, User, Loader } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import Input from "../components/Input"
import Button from "../components/Button"
import PasswordStrengthMeter from "../components/PasswordStrengthMeter"
import { authApi } from "../lib/api"

function SignUpPage() {
  const [ name, setName ] = useState("")
  const [ email, setEmail ] = useState("")
  const [ password, setPassword ] = useState("")
  const [ isPasswordFocused, setIsPasswordFocused ] = useState(false)
  const [ passwordStrengthScore, setPasswordStrengthScore ] = useState(0)
  const [ error, setError ] = useState("")
  const [ isLoading, setIsLoading ] = useState(false)
  const navigate = useNavigate()

  const isHasValue = !!name && !!email && passwordStrengthScore >= 4 && password.length >= 6

  const handleSignUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const result = await authApi.signup({ name, email, password })

    setIsLoading(false)

    if (!result.ok) {
      setError(result.message ?? "Could not create your account.")
      return
    }

    // Demo deployments can return the code so the verify step is testable
    // without a mail provider.
    if (result.data?.verificationCode) {
      sessionStorage.setItem("demoVerificationCode", result.data.verificationCode)
    }

    navigate("/verify-email", { state: { email } })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-md w-full bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl overflow-hidden"
    >
      <div className="p-8">
        <h2 className="text-3xl font-bold mb-6 text-center bg-linear-to-r from-green-400 to-emerald-500 text-transparent bg-clip-text">
          Create Account
        </h2>
        { error && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            { error }
          </p>
        ) }
        <form onSubmit={handleSignUp}>
          <Input
            icon={User}
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            icon={Mail}
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            icon={Lock}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={() => setIsPasswordFocused(false)}
          />
          { (isPasswordFocused || password.length > 0) && <PasswordStrengthMeter password={password} {...{ setPasswordStrengthScore }} /> }
          <Button
            className="mt-5"
            type="submit"
            whileHover={ !isHasValue || isLoading? {} : undefined }
            disabled={ !isHasValue || isLoading }
          >
            { isLoading
              ? <Loader className="w-6 h-6 animate-spin mx-auto" />
              : "Sign Up" }
          </Button>
        </form>
      </div>
      <div className="px-8 py-4 bg-gray-900/50 flex justify-center">
        <p className="text-sm text-gray-400">
          Already have an account?{" "}
          <Link
            to={"/login"}
            className="text-green-400 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </motion.div> //glassmorphism card
  )
}

export default SignUpPage
