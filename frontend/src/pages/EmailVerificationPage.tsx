import { useState, useRef, type ReactNode } from "react"
import { motion } from "framer-motion"
import Button from "../components/Button"

function EmailVerificationPage() {
  const [ code, setCode ] = useState(["", "", "", "", "", ""])
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const isLoading = false

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
  }

  const handleChange = (index: number, target: string) => {
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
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
      <p className="text-center text-gray-300 mb-6">Enter the 6-digit code sent to your email address.</p>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-between">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el }}
              type="text"
              maxLength={6}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-12 text-center text-2xl font-bold bg-gray-700 text-white border-2 border-gray-600 rounded-lg focus:border-green-500 focus:outline-none"
            >
              
            </input>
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