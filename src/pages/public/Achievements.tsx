import { motion } from "framer-motion";
import { FaTrophy, FaMedal } from "react-icons/fa";

export const Achievements = () => {
  return (
    <div className="w-full min-h-screen bg-slate-900 text-slate-200 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-5xl font-black text-white mb-6">Our <span className="text-yellow-400">Achievements</span></h1>
          <p className="text-slate-400 text-xl">A track record of excellence spanning over a decade.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { icon: <FaTrophy />, title: "National Math Olympiad Winners", desc: "Our students have consistently secured top 10 rankings in the last 4 years." },
            { icon: <FaMedal />, title: "10,000+ Students Graduated", desc: "A robust alumni network of students currently in top-tier engineering universities." }
          ].map((item, i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ delay: i * 0.1 }}
               className="bg-slate-800/50 border border-slate-700 p-8 rounded-3xl"
             >
               <div className="w-16 h-16 bg-yellow-400/10 rounded-2xl flex items-center justify-center text-yellow-400 text-2xl mb-6">
                 {item.icon}
               </div>
               <h3 className="text-2xl font-bold text-white mb-3">{item.title}</h3>
               <p className="text-slate-400">{item.desc}</p>
             </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
