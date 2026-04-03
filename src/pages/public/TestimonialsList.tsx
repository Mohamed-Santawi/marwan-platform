import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { Testimonial } from "../../types";
import { FaQuoteLeft, FaStar } from "react-icons/fa";
import { LoadingSpinner } from "../../components/LoadingSpinner";

export const TestimonialsList = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllTestimonials = async () => {
      try {
        const q = query(
          collection(db, "testimonials"),
          where("approved", "==", true),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        setTestimonials(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Testimonial));
      } catch (err) {
        console.error("Error fetching testimonials:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllTestimonials();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="w-full min-h-screen bg-slate-900 text-slate-200 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-5xl font-black text-white mb-6">Student <span className="text-yellow-400">Reviews</span></h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto">
            Discover what our students have to say about their experience with the Marwan Platform. Real feedback from real learners.
          </p>
        </motion.div>

        {testimonials.length > 0 ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {testimonials.map((test, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                key={test.id} 
                className="break-inside-avoid bg-slate-800 p-8 rounded-3xl border border-slate-700 relative shadow-sm hover:border-yellow-400/50 transition-colors"
              >
                <FaQuoteLeft className="absolute top-6 right-8 text-4xl text-slate-700/50" />
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, idx) => (
                    <FaStar key={idx} className={idx < test.rating ? "text-yellow-400" : "text-slate-600"} />
                  ))}
                </div>
                <p className="text-slate-300 italic mb-8 relative z-10 leading-relaxed">"{test.content}"</p>
                <div className="mt-auto pt-6 border-t border-slate-700">
                  <h4 className="text-white font-bold text-lg">{test.studentName}</h4>
                  <p className="text-slate-500 text-sm">Verified Student</p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center p-16 bg-slate-800/30 rounded-3xl border border-slate-800 border-dashed max-w-2xl mx-auto">
            <p className="text-slate-400 text-lg">No reviews have been published yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
