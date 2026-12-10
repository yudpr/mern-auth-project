import { useState } from "react"
import { motion } from "framer-motion"
import { Lock, Loader } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import Input from "../components/Input"
import Button from "../components/Button"
import { authApi } from "../lib/api"

function ResetPasswordPage() {
  const [ password, setPassword ] = useState("")
  const [ confirmPassword, setConfirmPassword ] = useState("")
  const [ message, setMessage ] = useState("")
  const [ error, setError ] = useState("")
  const [ isLoading, setIsLoading ] = useState(false)
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    if (!token) {
      setError("This reset link is invalid.")
      return
    }

    setIsLoading(true)

    const result = await authApi.resetPassword(token, password)

    setIsLoading(false)

    if (!result.ok) {
      setError(result.message ?? "Could not reset your password.")
      return
    }

    setMessage("Password changed. Redirecting to login...")
    setTimeout(() => navigate("/login"), 1500)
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
          Reset Password
        </h2>
        { error && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{ error }</p>
        ) }
        { message && (
          <p className="mb-4 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">{ message }</p>
        ) }
        <form onSubmit={handleSubmit}>
          <Input
            icon={Lock}
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            icon={Lock}
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" disabled={isLoading}>
            { isLoading
              ? <Loader className="w-6 h-6 animate-spin mx-auto" />
              : "Change password" }
          </Button>
        </form>
      </div>
      <div className="px-8 py-4 bg-gray-900/50 flex justify-center">
        <p className="text-sm text-gray-400">
          <Link to="/login" className="text-green-400 hover:underline">Back to login</Link>
        </p>
      </div>
    </motion.div>
  )
}

export default ResetPasswordPage
