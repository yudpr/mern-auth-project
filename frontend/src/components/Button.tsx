import { motion } from "framer-motion"
import type { MotionProps } from "framer-motion"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

function Button({ children, className, ...props }: ButtonProps & MotionProps ) {
  return (
    <motion.button
      { ...props }
      whileHover={{ scale: 1.02 }}
      whileTap= {{ scale: 0.98 }}
      className={`w-full py-3 px-4 bg-linear-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg shadow-sm shadow-gray-900 hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition duration-200 ${className}`}
    >
      { children }
    </motion.button>
  )
}

export default Button