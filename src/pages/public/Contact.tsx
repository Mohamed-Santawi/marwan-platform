import { motion } from "framer-motion";
import { FaEnvelope, FaPhone } from "react-icons/fa";

export const Contact = () => {
  return (
    <div className="w-full min-h-screen bg-slate-900 text-slate-200 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-black text-white mb-8 text-center"
        >
          Get in <span className="text-yellow-400">Touch</span>
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-8"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Contact Information</h2>
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                <FaEnvelope className="text-yellow-400" />
              </div>
              <div>
                <p className="font-semibold text-white">Email Us</p>
                <p>support@marwanplatform.com</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-300">
              <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                <FaPhone className="text-yellow-400" />
              </div>
              <div>
                <p className="font-semibold text-white">Call Us</p>
                <p>+1 (555) 123-4567</p>
              </div>
            </div>
          </motion.div>

          <motion.form 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-800/50 border border-slate-700 p-8 rounded-3xl space-y-6"
            onSubmit={(e) => e.preventDefault()}
          >
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Name</label>
              <input type="text" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-400" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Message</label>
              <textarea rows={4} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-400" placeholder="How can we help you?" />
            </div>
            <button className="w-full bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold py-4 rounded-xl transition-colors">
              Send Message
            </button>
          </motion.form>
        </div>
      </div>
    </div>
  );
};
