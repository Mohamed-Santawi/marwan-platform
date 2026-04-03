import { motion } from "framer-motion";
import { FaCrown } from "react-icons/fa";

export const TopStudents = () => {
  return (
    <div className="w-full min-h-screen bg-slate-900 text-slate-200 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-5xl font-black text-white mb-6">Hall of <span className="text-yellow-400">Fame</span></h1>
          <p className="text-slate-400 text-xl">Celebrating the highest achievers in our platform.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
             <motion.div 
               key={idx}
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: idx * 0.05 }}
               className="bg-slate-800 p-6 rounded-3xl text-center border border-slate-700 relative overflow-hidden"
             >
               {idx <= 3 && (
                 <div className="absolute top-0 right-0 p-4">
                    <FaCrown className={`text-2xl ${idx === 1 ? 'text-yellow-400' : idx === 2 ? 'text-slate-300' : 'text-amber-600'}`} />
                 </div>
               )}
               <div className="w-20 h-20 bg-slate-700 rounded-full mx-auto mb-4 border-2 border-slate-600" />
               <h3 className="text-xl font-bold text-white mb-1">Student #{idx}</h3>
               <p className="text-sm text-yellow-400 font-bold mb-4">Grade 12</p>
               <div className="bg-slate-900 py-2 rounded-xl text-emerald-400 font-mono">
                 99.9% Overall
               </div>
             </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
