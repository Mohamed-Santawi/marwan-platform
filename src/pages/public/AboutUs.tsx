import { motion } from "framer-motion";

export const AboutUs = () => {
  return (
    <div className="w-full min-h-screen bg-slate-900 text-slate-200 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black text-white mb-8"
        >
          About <span className="text-yellow-400">Marwan Platform</span>
        </motion.h1>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="prose prose-invert prose-lg max-w-none text-slate-300"
        >
          <p className="lead text-xl text-slate-400 mb-8">
            Empowering the next generation of math scholars through interactive, advanced, and personalized learning experiences.
          </p>
          <p>
            Founded by industry veterans and math enthusiasts, Marwan Platform is dedicated to making complex mathematics accessible and deeply understandable. We go beyond rote memorization to instill a genuine passion for problem-solving.
          </p>
          <h2 className="text-3xl font-bold text-white mt-12 mb-6">Our Mission</h2>
          <p>
            To provide every student with the tools, the support, and the environment they need to excel in their academic journey. With our AI tutor, exhaustive video libraries, and meticulous granular grading systems, we ensure no student is ever left behind.
          </p>
        </motion.div>
      </div>
    </div>
  );
};
