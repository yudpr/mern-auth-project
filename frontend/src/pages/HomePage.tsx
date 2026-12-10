import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import Button from "../components/Button"
import { authApi, type AuthUser } from "../lib/api"

function HomePage() {
  const [ user, setUser ] = useState<AuthUser | null>(null)
  const [ isLoading, setIsLoading ] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    authApi.checkAuth().then(result => {
      if (result.ok) setUser(result.data?.user ?? null)
      setIsLoading(false)
    })
  }, [])

  const handleLogout = async () => {
    await authApi.logout()
    setUser(null)
    navigate("/login")
  }

  if (isLoading) {
    return <p className="text-gray-300">Checking your session...</p>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-2xl p-8 text-center"
    >
      { user ? (
        <>
          <h2 className="text-3xl font-bold mb-3 bg-linear-to-r from-green-400 to-emerald-500 text-transparent bg-clip-text">
            Welcome back, { user.name }
          </h2>
          <p className="text-gray-300 mb-1">{ user.email }</p>
          <p className="text-sm text-gray-400 mb-8">
            { user.isVerified ? "Email verified" : "Email not verified yet" }
          </p>
          <Button onClick={handleLogout}>Log out</Button>
        </>
      ) : (
        <>
          <h2 className="text-3xl font-bold mb-3 bg-linear-to-r from-green-400 to-emerald-500 text-transparent bg-clip-text">
            MERN Auth
          </h2>
          <p className="text-gray-300 mb-8">
            Sign in or create an account to try the full flow.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/signup"><Button>Create account</Button></Link>
            <Link to="/login"><Button>Log in</Button></Link>
          </div>
        </>
      ) }
    </motion.div>
  )
}

export default HomePage
