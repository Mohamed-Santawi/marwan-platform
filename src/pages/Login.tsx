import { useState, useEffect } from "react";
import { useNavigate, ScrollRestoration, useLocation } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { FaEnvelope, FaLock, FaSignInAlt, FaGraduationCap, FaEye, FaEyeSlash, FaUserPlus, FaUser, FaPhone, FaBook } from "react-icons/fa";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useAuth } from "../hooks/useAuth";

export const Login = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const { refreshRole } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState("");
  const [parentMobile, setParentMobile] = useState("");
  const [course, setCourse] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Animation variants
  const fadeIn: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      if (isSignUp) {
        if (!fullName || !grade || !parentMobile || !course) {
          setError("Please fill in all fields.");
          setLoading(false);
          return;
        }
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const userRef = doc(db, "users", result.user.uid);
        await setDoc(userRef, {
          email: result.user.email,
          name: fullName,
          fullName: fullName,
          grade: grade,
          parentMobile: parentMobile,
          course: course,
          role: "student",
          createdAt: new Date().toISOString()
        });
        await refreshRole(result.user.uid);
        navigate("/");
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const userRef = doc(db, "users", result.user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists() && userSnap.data().role === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError("Email already in use. Please sign in.");
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError("Invalid email or password.");
      } else if (err.code === 'auth/weak-password') {
        setError("Password should be at least 6 characters.");
      } else {
        setError(err.message || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen w-full bg-slate-900 flex flex-col lg:flex-row font-sans overflow-x-hidden">
      <ScrollRestoration />
      {/* Left side: Hero / Branding */}
      <div className="w-full lg:w-1/2 min-h-[50vh] lg:min-h-screen relative flex items-center justify-center p-8 lg:p-16 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 opacity-90 z-0" />
        <div className="absolute top-1/4 -left-1/4 w-[500px] h-[500px] bg-yellow-400/10 blur-[120px] rounded-full z-0" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-purple-500/10 blur-[100px] rounded-full z-0" />

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          transition={{ staggerChildren: 0.2 }}
          className="relative z-10 w-full max-w-lg"
        >
          <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 backdrop-blur-md mb-8 shadow-lg">
            <FaGraduationCap className="text-yellow-400" />
            <span className="text-sm font-semibold text-slate-200 tracking-wider uppercase">Marwan Platform</span>
          </motion.div>
          
          <motion.h1 variants={fadeIn} className="text-5xl lg:text-7xl font-black text-white leading-tight mb-6 tracking-tight">
            Master Math with <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200">
              Confidence.
            </span>
          </motion.h1>
          
          <motion.p variants={fadeIn} className="text-xl text-slate-300 mb-12 leading-relaxed font-light">
            Your personalized learning journey starts here. Access video lessons, exam prep, and our cutting-edge AI assistant.
          </motion.p>
          
          {/* Hero Image */}
          <motion.div variants={fadeIn} className="relative group perspective hover:-translate-y-2 transition-transform duration-500">
            <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/20 to-purple-500/20 rounded-3xl blur-2xl transition-all duration-700 group-hover:blur-3xl" />
            <img 
              src="/nano_banana_hero.png" 
              alt="Marwan Platform Hero" 
              className="relative w-full rounded-2xl border border-slate-700 shadow-2xl object-cover lg:max-h-[350px]"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Right side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-slate-900 border-l border-slate-800 z-10">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="w-full max-w-md bg-slate-800/80 border border-slate-700 p-8 lg:p-10 rounded-3xl backdrop-blur-xl shadow-2xl"
        >
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-3">
              {isSignUp ? "Create an Account" : "Welcome Back"}
            </h2>
            <p className="text-slate-400 text-lg">
              {isSignUp ? "Sign up to start your journey" : "Sign in to continue your learning"}
            </p>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-6">
            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center font-medium">
                {error}
              </motion.div>
            )}

            <div className="space-y-5">
              {isSignUp && (
                <>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                      <FaUser />
                    </div>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Student Full Name"
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                      <FaGraduationCap />
                    </div>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg appearance-none"
                    >
                      <option value="" disabled className="bg-slate-900">Select Grade</option>
                      <option value="G 10" className="bg-slate-900">G 10</option>
                      <option value="G 11" className="bg-slate-900">G 11</option>
                      <option value="G 12" className="bg-slate-900">G 12</option>
                    </select>
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                      <FaPhone />
                    </div>
                    <input
                      type="tel"
                      value={parentMobile}
                      onChange={(e) => setParentMobile(e.target.value)}
                      placeholder="Parent Mobile Number"
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                      <FaBook />
                    </div>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg appearance-none"
                    >
                      <option value="" disabled className="bg-slate-900">Select Course</option>
                      <option value="Math" className="bg-slate-900">Math</option>
                    </select>
                  </div>
                </>
              )}

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                  <FaEnvelope />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                  className="w-full pl-12 pr-4 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                  <FaLock />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full pl-12 pr-12 py-4 bg-slate-900/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium shadow-inner text-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 transition-colors outline-none cursor-pointer"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-4 mt-2 bg-gradient-to-r from-yellow-500 to-yellow-400 text-slate-900 font-extrabold text-lg rounded-xl hover:from-yellow-400 hover:to-yellow-300 transition-all active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:shadow-[0_0_30px_rgba(234,179,8,0.4)] cursor-pointer"
            >
              {isSignUp ? <FaUserPlus /> : <FaSignInAlt />}
              {loading ? (isSignUp ? "Signing up..." : "Signing in...") : (isSignUp ? "Sign Up" : "Sign In")}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
              }}
              className="text-slate-400 hover:text-yellow-400 transition-colors text-sm font-medium cursor-pointer"
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
            </button>
          </div>

          
        </motion.div>
      </div>
    </div>
  );
};
