import { motion } from "framer-motion";

export const LoadingSpinner = () => {
  return (
    <div className="flex flex-col h-screen w-full items-center justify-center bg-gray-900 text-white">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="w-16 h-16 border-t-4 border-b-4 border-yellow-400 rounded-full"
      />
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut", repeatType: "reverse" }}
        className="mt-6 text-xl font-medium tracking-widest text-yellow-100"
      >
        LOADING...
      </motion.p>
    </div>
  );
};
