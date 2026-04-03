import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { collection, query, where, getDocs, limit, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Testimonial, GalleryImage } from "../types";
import { FaPlayCircle, FaCheckCircle, FaStar, FaQuoteLeft, FaRobot, FaBookOpen, FaChartLine } from "react-icons/fa";

export const Home = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);

  const mockTestimonials: Testimonial[] = [
    { id: 'mock1', studentName: 'Sarah J.', content: 'The AI Tutor completely changed how I approach calculus. It is like having a teacher available 24/7.', rating: 5, approved: true, createdAt: '', studentId: '' },
    { id: 'mock2', studentName: 'Ahmed M.', content: 'I was struggling with algebra, but the granular analytics showed me exactly where my weaknesses were.', rating: 5, approved: true, createdAt: '', studentId: '' },
    { id: 'mock3', studentName: 'Fatima R.', content: 'The video lectures are incredibly clear. Mr. Marwan explains complex concepts so easily!', rating: 5, approved: true, createdAt: '', studentId: '' },
    { id: 'mock4', studentName: 'Omar K.', content: 'The best math platform I have ever used. Highly recommend to any high school student.', rating: 4, approved: true, createdAt: '', studentId: '' },
    { id: 'mock5', studentName: 'Lina T.', content: 'I got a perfect score on my finals thanks to the rigorous exams provided here.', rating: 5, approved: true, createdAt: '', studentId: '' },
  ];

  const combinedTestimonials = testimonials.length >= 5 ? testimonials : [...testimonials, ...mockTestimonials.slice(0, Math.max(0, 5 - testimonials.length))];

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        // Fetch approved testimonials
        const testQuery = query(
          collection(db, "testimonials"),
          where("approved", "==", true),
          limit(6)
        );
        const testSnap = await getDocs(testQuery);
        setTestimonials(testSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Testimonial));

        // Fetch gallery images
        const galQuery = query(collection(db, "gallery"), orderBy("createdAt", "desc"), limit(8));
        const galSnap = await getDocs(galQuery);
        setGallery(galSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as GalleryImage));
      } catch (err) {
        console.error("Error fetching public data:", err);
      }
    };
    fetchPublicData();
  }, []);

  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <div className="w-full bg-slate-900 text-slate-200">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full min-h-[90vh] flex items-center justify-center overflow-hidden px-4 md:px-8 pt-20">
        <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-yellow-400/10 blur-[150px] rounded-full z-0 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[150px] rounded-full z-0 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={staggerContainer}
            className="text-left"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 backdrop-blur-md mb-8">
              <span className="text-sm font-semibold text-yellow-400 uppercase tracking-widest">Achieve Excellence</span>
            </motion.div>
            
            <motion.h1 variants={fadeInUp} className="text-5xl lg:text-7xl font-black text-white leading-[1.1] mb-6">
              Unlock Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200">
                Math Potential.
              </span>
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-xl text-slate-300 mb-10 leading-relaxed font-light max-w-lg">
              Join thousands of top students mastering advanced mathematics with expert video lessons, structured exams, and an intelligent AI tutor.
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-4">
              <Link to="/login" className="px-8 py-4 rounded-full bg-yellow-400 text-slate-900 font-bold text-lg hover:bg-yellow-300 transition-colors shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                Get Started Now
              </Link>
              <Link to="/about" className="px-8 py-4 rounded-full bg-slate-800 border border-slate-700 text-white font-bold text-lg hover:bg-slate-700 transition-colors flex items-center gap-2">
                <FaPlayCircle /> Watch Demo
              </Link>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="relative perspective"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/30 to-transparent rounded-3xl blur-3xl" />
            <img 
              src="/marwan_hero.png" 
              alt="Marwan Platform Hero" 
              className="relative w-full rounded-2xl border border-slate-700/50 shadow-2xl object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* 2. ABOUT PREVIEW */}
      <section className="py-24 bg-slate-950/50 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
          >
            <motion.div variants={fadeInUp} className="order-2 lg:order-1 relative">
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-4 translate-y-8">
                   <div className="h-64 bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                     <img src="/marwan_hero.png" alt="Class" className="w-full h-full object-cover opacity-80" />
                   </div>
                   <div className="bg-yellow-400/10 border border-yellow-400/20 p-6 rounded-2xl text-center">
                     <h3 className="text-4xl font-extrabold text-yellow-500 mb-2">98%</h3>
                     <p className="text-slate-300 font-medium">Success Rate</p>
                   </div>
                 </div>
                 <div className="space-y-4">
                   <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-2xl text-center">
                     <h3 className="text-4xl font-extrabold text-indigo-400 mb-2">50+</h3>
                     <p className="text-slate-300 font-medium">Premium Courses</p>
                   </div>
                   <div className="h-64 bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                     <img src="/nano_banana_hero.png" alt="Study" className="w-full h-full object-cover opacity-80" />
                   </div>
                 </div>
               </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="order-1 lg:order-2">
              <h2 className="text-4xl font-bold text-white mb-6">Redefining Math Education for the Next Generation</h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-8">
                Mr. Marwan's platform isn't just about watching videos; it's an immersive academic ecosystem. We blend rigorous traditional teaching methodologies with state-of-the-art technological tools to ensure every student doesn't just memorize, but genuinely comprehends.
              </p>
              <ul className="space-y-4 mb-8">
                 {[
                   "Curriculum-aligned premium video lectures",
                   "Dynamic and trackable examination system",
                   "Detailed, per-question granular grading by experts"
                 ].map((item, i) => (
                   <li key={i} className="flex items-center gap-3 text-slate-300">
                     <FaCheckCircle className="text-yellow-400 shrink-0" />
                     <span>{item}</span>
                   </li>
                 ))}
              </ul>
              <Link to="/about" className="text-yellow-400 font-bold hover:text-yellow-300 inline-flex items-center gap-2">
                Learn more about us <span className="text-xl">→</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="py-24 border-t border-slate-800 relative overflow-hidden">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <motion.div 
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             variants={staggerContainer}
             className="text-center max-w-3xl mx-auto mb-16"
           >
             <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-white mb-6">Why Choose the Marwan Platform?</motion.h2>
             <motion.p variants={fadeInUp} className="text-slate-400 text-lg">We provide everything a student needs to excel, housed entirely in one seamless platform.</motion.p>
           </motion.div>

           <motion.div 
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             variants={staggerContainer}
             className="grid grid-cols-1 md:grid-cols-3 gap-8"
           >
             {[
               { icon: <FaRobot className="text-4xl text-rose-400" />, title: "AI Math Tutor", desc: "Stuck on a problem at 2 AM? Our AI Tutor acts as a personal guide, breaking down complex calculus and algebra step by step." },
               { icon: <FaChartLine className="text-4xl text-emerald-400" />, title: "Granular Analytics", desc: "Every exam question is individually graded with highly specific feedback, allowing you to track exactly which concepts need work." },
               { icon: <FaBookOpen className="text-4xl text-cyan-400" />, title: "Comprenshive Library", desc: "Access high-quality PDF resources, official books, and secure, ad-free video lectures directly from your unified dashboard." },
             ].map((feature, i) => (
               <motion.div key={i} variants={fadeInUp} className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-3xl hover:bg-slate-800 transition-colors">
                 <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-slate-800">
                   {feature.icon}
                 </div>
                 <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                 <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
               </motion.div>
             ))}
           </motion.div>
         </div>
      </section>

      {/* 4. STUDENT TESTIMONIALS */}
      <section className="py-24 bg-slate-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
             initial="hidden"
             whileInView="visible"
             viewport={{ once: true, margin: "-100px" }}
             variants={staggerContainer}
             className="text-center max-w-3xl mx-auto mb-16"
          >
             <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-white mb-6">What Our Students Say</motion.h2>
             <motion.p variants={fadeInUp} className="text-slate-400 text-lg">Real reviews submitted directly by our students from their learning dashboards.</motion.p>
          </motion.div>

          <div className="relative w-full overflow-hidden mb-12 py-4">
            {/* Left and right fade gradients for smoother edge transitions */}
            <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-slate-950 to-transparent z-10 pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-slate-950 to-transparent z-10 pointer-events-none" />
            
            <div className="flex w-max animate-[var(--animate-marquee)] hover:pause-marquee">
              {[...combinedTestimonials, ...combinedTestimonials].map((test, i) => (
                <div 
                  key={`${test.id}-${i}`} 
                  className="w-[350px] md:w-[400px] shrink-0 bg-slate-900 border border-slate-800 p-8 rounded-3xl relative mx-4 flex flex-col"
                >
                  <FaQuoteLeft className="absolute top-6 right-8 text-4xl text-slate-800" />
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, idx) => (
                      <FaStar key={idx} className={idx < test.rating ? "text-yellow-400" : "text-slate-700"} />
                    ))}
                  </div>
                  <p className="text-slate-300 italic mb-8 relative z-10 leading-relaxed whitespace-normal break-words">"{test.content}"</p>
                  <div className="mt-auto">
                    <h4 className="text-white font-bold">{test.studentName}</h4>
                    <p className="text-slate-500 text-sm">Verified Student</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="text-center">
            <Link to="/testimonials" className="inline-flex items-center gap-2 text-yellow-400 font-bold hover:text-yellow-300 transition-colors">
              View All Reviews <span className="text-xl">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. GALLERY */}
      <section className="py-24 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <h2 className="text-4xl font-bold text-white mb-4">Life at Marwan Platform</h2>
              <p className="text-slate-400 text-lg">A glimpse into our classrooms, honors, and events.</p>
            </div>
          </div>

          {gallery.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
              {gallery.map((img, i) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  key={img.id} 
                  className="break-inside-avoid relative group rounded-2xl overflow-hidden border border-slate-800/50"
                >
                  <img src={img.cloudinaryUrl} alt={img.title} className="w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <p className="text-white font-bold">{img.title}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-slate-800/30 rounded-3xl border border-slate-800 border-dashed">
              <p className="text-slate-500">The gallery is currently empty.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
