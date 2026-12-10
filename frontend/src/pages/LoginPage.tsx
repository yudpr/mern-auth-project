import { useState } from "react"
import { motion } from "framer-motion"
import { Mail, Lock, Loader } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import Input from "../components/Input"
import Button from "../components/Button"
import { authApi } from "../lib/api"

function LoginPage() {
  const [ email, setEmail ] = useState("")
  const [ password, setPassword ] = useState("")
  const [ error, setError ] = useState("")
  const [ isLoading, setIsLoading ] = useState(false)
  const navigate = useNavigate()

  const isHasValue = !!email && !!password

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    const result = await authApi.login({ email, password })

    setIsLoading(false)

    if (!result.ok) {
      setError(result.message ?? "Could not log you in.")
      return
    }

    navigate("/")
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
          Welcome Back
        </h2>
        { error && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            { error }
          </p>
        ) }
        <form onSubmit={handleLogin}>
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
          />
          <div className="flex items-center mb-6 ml-2">
            <Link
              to="/forgot-password"
              className="text-sm text-green-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Button
            type="submit"
            whileHover={ !isHasValue || isLoading? {} : undefined }
            disabled={ !isHasValue || isLoading }
          >
            { isLoading
              ? <Loader className="w-6 h-6 animate-spin mx-auto" />
              : "Login" }
          </Button>
        </form>
      </div>
       <div className="px-8 py-4 bg-gray-900/50 flex justify-center">
        <p className="text-sm text-gray-400">
          Don't have an account?{" "}
          <Link
            to={"/signup"}
            className="text-green-400 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </motion.div>
  )
}

export default LoginPage
