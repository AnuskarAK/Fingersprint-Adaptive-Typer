import React from 'react';
import { motion } from 'framer-motion';

const Caret = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
      className="inline-block w-[3px] h-[1.2em] bg-blue-400 absolute transition-all duration-100 ease-out"
      style={{
        left: -1.5,
        top: 2,
      }}
    />
  );
};

export default Caret;
