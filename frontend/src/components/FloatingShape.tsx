import { motion } from "framer-motion"

interface FloatingShapeProps {
  color: string
  size: string
  top: string
  left: string
  delay: number
}

const FloatingShape = ({ color, size, top, left, delay}: FloatingShapeProps) => {
  return (
    <motion.div
      className={`absolute rounded-full ${color} ${size} opacity-25 blur-2xl`}
      style={{ top, left }}
      animate={{
        y: ["0%", "100%", "0%"],
        x: ["0%", "100%", "0%"],
        rotate: [0, 360]
      }}
      transition={{
        duration: 20,
        ease: "linear",
        repeat: Infinity,
        delay
      }}
      aria-hidden="true" //best practice: so this component not accessible by screen reader.
    ></motion.div>
  )
}

export default FloatingShape