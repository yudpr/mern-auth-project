import { motion } from "framer-motion"
import type { MotionProps } from "framer-motion"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

function Button({ children, className, whileHover, whileTap, ...props }: ButtonProps & MotionProps ) {

  // Default animations
  const defaultWhileHover = { scale: 1.02 }
  const defaultWhileTap = { scale: 0.98 }

  return (
    <motion.button
      { ...props }
      whileHover={ whileHover || defaultWhileHover }
      whileTap= { whileTap || defaultWhileTap }
      className={ `w-full py-3 px-4 bg-linear-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg shadow-sm shadow-gray-900 hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition duration-200 disabled:from-green-700 disabled:to-emerald-800 ${className}` }
    >
      { children }
    </motion.button>
  )
}

export default Button