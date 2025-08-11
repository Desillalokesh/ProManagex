import React from 'react';
import { motion } from 'framer-motion';

export const Performance = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-lg shadow-md p-6"
  >
    <h2 className="text-2xl font-bold text-gray-800">Performance</h2>
  </motion.div>
);

export default Performance;