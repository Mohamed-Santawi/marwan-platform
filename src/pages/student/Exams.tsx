import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, getDocs, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import type { Exam, Submission } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaClipboardList, FaCheckCircle, FaLock, FaArrowRight } from "react-icons/fa";

export const Exams = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchExams = async () => {
      try {
        // 1. Fetch all root exams
        const qExams = query(collection(db, "exams"), orderBy("createdAt", "desc"));
        const examSnap = await getDocs(qExams);
        const fetchedExams = examSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Exam);
        
        // 2. Fetch student's submissions to apply UI lockouts
        const qSubs = query(collection(db, "submissions"), where("studentId", "==", user.uid));
        const subSnap = await getDocs(qSubs);
        const fetchedSubs = subSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Submission);

        setExams(fetchedExams);
        setMySubmissions(fetchedSubs);
      } catch (error) {
        console.error("Failed to load exams:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExams();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">My Exams</h1>
        <p className="text-slate-400">Take examinations designed by your instructor.</p>
      </div>

      {exams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map((exam) => {
            const submission = mySubmissions.find(s => s.examId === exam.id);
            const isCompleted = !!submission;

            return (
              <div 
                key={exam.id} 
                className={`bg-slate-800 border rounded-2xl p-6 shadow-sm flex flex-col transition-all ${
                  isCompleted ? "border-emerald-500/30 opacity-80" : "border-slate-700 hover:border-slate-500 hover:shadow-lg"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    isCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-purple-500/10 text-purple-400"
                  }`}>
                    <FaClipboardList className="text-xl" />
                  </div>
                  {isCompleted && (
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-3 py-1 rounded-full uppercase tracking-wider">
                       <FaCheckCircle /> Completed
                    </span>
                  )}
                </div>
                
                <h3 className="text-white font-bold text-xl mb-2">{exam.title}</h3>
                <p className="text-slate-400 text-sm mb-6 flex-1">
                  This examination contains {exam.questions.length} questions.
                </p>
                
                <div className="pt-4 border-t border-slate-700/50 flex items-center justify-between mt-auto">
                  <span className="text-xs text-slate-500 font-medium font-mono">
                    Created {new Date(exam.createdAt).toLocaleDateString()}
                  </span>
                  
                  {isCompleted ? (
                    <button disabled className="flex items-center gap-2 text-slate-500 px-4 py-2 text-sm font-bold bg-slate-900 rounded-lg cursor-not-allowed">
                      <FaLock size={12} /> Locked
                    </button>
                  ) : (
                    <Link 
                      to={`/student/exams/${exam.id}`}
                      className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors group"
                    >
                      Begin Exam <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="w-full py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-800/30 rounded-3xl border border-slate-700/50">
          <FaClipboardList className="text-6xl text-slate-700 mb-4" />
          <h2 className="text-xl font-semibold text-slate-400 mb-2">No Exams Found</h2>
          <p>Your instructor has not published any tests yet.</p>
        </div>
      )}
    </div>
  );
};
