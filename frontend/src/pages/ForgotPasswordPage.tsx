import { useState } from "react"
import { motion } from "framer-motion"
import { Mail, Loader } from "lucide-react"
import { Link } from "react-router-dom"
import Input from "../components/Input"
import Button from "../components/Button"
import { authApi } from "../lib/api"

function ForgotPasswordPage() {
  const [ email, setEmail ] = useState("")
  const [ message, setMessage ] = useState("")
  const [ error, setError ] = useState("")
  const [ isLoading, setIsLoading ] = useState(false)

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setMessage("")
    setIsLoading(true)

    const result = await authApi.forgotPassword(email)

    setIsLoading(false)

    if (!result.ok) {
      setError(result.message ?? "Could not request a reset link.")
      return
    }

    setMessage(result.message ?? "If that email exists, a reset link has been sent.")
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
          Forgot Password
        </h2>
        <p className="text-center text-gray-300 mb-6">
          Enter your email and we'll send you a reset link.
        </p>
        { error && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{ error }</p>
        ) }
        { message && (
          <p className="mb-4 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">{ message }</p>
        ) }
        <form onSubmit={handleSubmit}>
          <Input
            icon={Mail}
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button
            type="submit"
            whileHover={ !email || isLoading ? {} : undefined }
            disabled={!email || isLoading}
          >
            { isLoading
              ? <Loader className="w-6 h-6 animate-spin mx-auto" />
              : "Send reset link" }
          </Button>
        </form>
      </div>
      <div className="px-8 py-4 bg-gray-900/50 flex justify-center">
        <p className="text-sm text-gray-400">
          Remembered it?{" "}
          <Link to="/login" className="text-green-400 hover:underline">Back to login</Link>
        </p>
      </div>
    </motion.div>
  )
}

export default ForgotPasswordPage
