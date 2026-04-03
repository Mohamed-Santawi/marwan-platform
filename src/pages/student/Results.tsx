import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, getDocs, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import type { Submission } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaClipboardCheck } from "react-icons/fa";

export const Results = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchResults = async () => {
      try {
        const qSubs = query(
          collection(db, "submissions"), 
          where("studentId", "==", user.uid),
          where("graded", "==", true)
        );
        const subSnap = await getDocs(qSubs);
        setSubmissions(subSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Submission));
      } catch (error) {
        console.error("Failed to fetch results:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">My Graded Exams</h1>
        <p className="text-slate-400">Review your past performance and instructor feedback for each attempt.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {submissions.length === 0 ? (
          <div className="col-span-full p-20 text-center bg-slate-800/30 border border-slate-700/50 rounded-[3rem] shadow-inner">
            <FaClipboardCheck className="text-6xl text-slate-700 mx-auto mb-6 opacity-20" />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No graded exams to show yet.</p>
          </div>
        ) : (
          submissions.map((sub) => (
            <button
              key={sub.id}
              onClick={() => navigate(`/student/results/${sub.id}`)}
              className="w-full text-left p-8 rounded-[2.5rem] border border-slate-700 bg-slate-800/40 hover:bg-slate-800 hover:border-yellow-400 transition-all duration-300 group shadow-xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <FaClipboardCheck className="text-5xl" />
              </div>
              
              <div className="flex flex-col h-full justify-between">
                <div>
                  <h3 className="text-white font-black text-2xl mb-4 group-hover:text-yellow-400 transition-colors uppercase tracking-tight leading-tight">{sub.examTitle}</h3>
                  <div className="inline-flex items-center gap-2 bg-yellow-400 text-slate-900 px-5 py-2 rounded-2xl font-black text-xl shadow-lg border-2 border-yellow-300">
                    {sub.score} <span className="text-xs uppercase opacity-70 tracking-tighter">Points</span>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-700/50 flex justify-between items-center">
                    <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] italic">
                        {new Date(sub.submittedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-700/50 flex items-center justify-center text-slate-400 group-hover:bg-yellow-400 group-hover:text-slate-900 transition-all">
                        <FaClipboardCheck className="text-xs" />
                    </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
