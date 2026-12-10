import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { useLocation, useNavigate } from "react-router-dom"
import Button from "../components/Button"
import { authApi } from "../lib/api"

function EmailVerificationPage() {
  const [ code, setCode ] = useState(["", "", "", "", "", ""])
  const [ error, setError ] = useState("")
  const [ isLoading, setIsLoading ] = useState(false)
  const [ demoCode ] = useState(() => sessionStorage.getItem("demoVerificationCode"))
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const navigate = useNavigate()
  const location = useLocation()
  const email = (location.state as { email?: string } | null)?.email

  // A demo deployment returns the code with the signup response.
  useEffect(() => {
    if (demoCode && /^\d{6}$/.test(demoCode)) {
      setCode(demoCode.split(""))
    }
  }, [demoCode])

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const entered = code.join("")

    if (!/^\d{6}$/.test(entered)) {
      setError("Enter the 6-digit code.")
      return
    }

    setError("")
    setIsLoading(true)

    const result = await authApi.verifyEmail(entered)

    setIsLoading(false)

    if (!result.ok) {
      setError(result.message ?? "Could not verify your email.")
      return
    }

    sessionStorage.removeItem("demoVerificationCode")
    navigate("/")
  }

  const handleChange = (index: number, target: string) => {
    const digit = target.replace(/\D/g, "").slice(-1)
    setCode(prev => prev.map((value, i) => (i === index ? digit : value)))

    if (digit && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === "ArrowRight" && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-2xl p-8 w-full max-w-md"
    >
      <h2 className="text-3xl font-bold mb-6 text-center bg-linear-to-r from-green-400 to-emerald-500 text-transparent bg-clip-text">
        Verify Your Email
      </h2>
      <p className="text-center text-gray-300 mb-6">
        { email
          ? <>Enter the 6-digit code sent to <span className="text-green-400">{ email }</span>.</>
          : "Enter the 6-digit code sent to your email address." }
      </p>
      { demoCode && /^\d{6}$/.test(demoCode) && (
        <p className="mb-4 rounded-lg bg-green-500/10 px-3 py-2 text-center text-sm text-green-400">
          Demo mode: the code has been filled in for you.
        </p>
      ) }
      { error && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-center text-sm text-red-400">
          { error }
        </p>
      ) }
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-between">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-12 text-center text-2xl font-bold bg-gray-700 text-white border-2 border-gray-600 rounded-lg focus:border-green-500 focus:outline-none"
            />
          ))}
        </div>
        <Button
          className="mt-5"
          type="submit"
          whileHover={ isLoading? {} : undefined }
          disabled={isLoading}
        >
          { isLoading
            ? "Verifying..."
            : "Verify Email" }
        </Button>
      </form>
    </motion.div>
  )
}

export default EmailVerificationPage
