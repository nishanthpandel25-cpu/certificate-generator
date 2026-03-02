import { motion } from "framer-motion";

function AnimatedButton({ children, className = "", ...props }) {
  return (
    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={className} {...props}>
      {children}
    </motion.button>
  );
}

export default AnimatedButton;
