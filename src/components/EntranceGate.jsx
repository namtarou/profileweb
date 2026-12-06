import { motion } from 'framer-motion';

export default function EntranceGate({ onEnter }) {
  return (
    <motion.button
      id="enter-btn"
      className="gate"
      type="button"
      aria-label="Vào trang"
      onClick={onEnter}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span
        className="gate__curtain gate__curtain--left"
        initial={{ x: 0 }}
        exit={{ x: '-101%' }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
      <motion.span
        className="gate__curtain gate__curtain--right"
        initial={{ x: 0 }}
        exit={{ x: '101%' }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
      <motion.span
        className="gate__content"
        initial={{ opacity: 0.7, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.12 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="gate__mark" aria-hidden="true" />
        <span id="enter-label">Click anywhere to enter</span>
      </motion.span>
    </motion.button>
  );
}
