import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { collection, query, getDocs, doc, getDoc, addDoc, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import type { Exam, Submission } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaArrowLeft, FaPaperPlane, FaLock } from "react-icons/fa";

export const TakeExamPage = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  
  // Guard
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    if (!user || !examId) return;

    const fetchExamMatrix = async () => {
      try {
        setLoading(true);
        // 1. Check duplicate lock
        const qSub = query(
          collection(db, "submissions"), 
          where("examId", "==", examId), 
          where("studentId", "==", user.uid)
        );
        const subSnap = await getDocs(qSub);
        
        if (!subSnap.empty) {
          setIsLocked(true);
          return;
        }

        // 2. Load test
        const docRef = doc(db, "exams", examId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setExam({ id: docSnap.id, ...docSnap.data() } as Exam);
        } else {
          setError("Exam mapping not found.");
        }
      } catch (err: any) {
        console.error("Failed to load exam:", err);
        setError("Failed to initialize test environment.");
      } finally {
        setLoading(false);
      }
    };

    fetchExamMatrix();
  }, [user, examId]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !exam || !examId) return;
    
    // Validate all questions answered
    const unanswered = exam.questions.filter(q => !answers[q.id] || answers[q.id].trim() === "");
    if (unanswered.length > 0) {
      setSubmitError("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: Omit<Submission, "id"> = {
        examId: exam.id,
        examTitle: exam.title,
        studentId: user.uid,
        studentName: user.displayName ?? user.email ?? user.uid,
        answers,
        score: null,
        graded: false,
        feedback: {},
        submittedAt: new Date().toISOString()
      };

      await addDoc(collection(db, "submissions"), payload);
      
      // Success lockout
      setIsLocked(true);
    } catch (err) {
      console.error("Submit failed", err);
      setSubmitError("Error pushing submission to the grading queue. Check console.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (isLocked) {
    return (
      <div className="p-8 w-full min-h-full bg-slate-900 flex flex-col items-center justify-center">
        <div className="bg-slate-800 p-12 rounded-3xl border border-slate-700 max-w-md text-center shadow-2xl">
          <FaLock className="text-6xl text-emerald-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-white mb-2">Exam Locked</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            You have already successfully submitted this examination payload. Awaiting instructor review.
          </p>
          <button 
            onClick={() => navigate("/student/exams")}
            className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-xl transition-colors"
          >
            Return to Exams
          </button>
        </div>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="p-8 w-full min-h-full bg-slate-900 flex flex-col items-center justify-center text-rose-500">
        <h2 className="text-xl font-bold">{error || "Test Environment Failure"}</h2>
        <button onClick={() => navigate("/student/exams")} className="mt-4 text-white underline">Back</button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate("/student/exams")}
          className="flex items-center gap-2 text-slate-400 hover:text-white font-medium mb-6 transition-colors"
        >
          <FaArrowLeft /> Exit Test
        </button>

        <div className="bg-slate-800 border border-slate-700 p-8 rounded-3xl shadow-xl mb-8 border-t-4 border-t-rose-500">
          <h1 className="text-3xl font-bold text-white mb-2">{exam.title}</h1>
          <p className="text-slate-400">Total Questions: {exam.questions.length}</p>
        </div>

        {submitError && (
          <div className="mb-8 p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold flex justify-between items-center shadow-sm">
             {submitError}
             <button onClick={() => setSubmitError(null)} className="text-rose-500 hover:text-white transition-colors">
               Dismiss
             </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {exam.questions.map((q, index) => (
            <div key={q.id} className="bg-slate-800/80 border border-slate-700 p-6 md:p-8 rounded-2xl shadow-sm">
              <div className="flex gap-4 mb-6">
                 <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                    {index + 1}
                 </div>
                 <h3 className="text-lg md:text-xl font-medium text-slate-200 mt-1 leading-relaxed">
                   {q.text}
                 </h3>
              </div>
              
              <div className="pl-14">
                {q.type === "text" ? (
                  <textarea
                    rows={4}
                    required
                    value={answers[q.id] || ""}
                    onChange={e => handleAnswerChange(q.id, e.target.value)}
                    placeholder="Enter your response..."
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl p-4 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors resize-y leading-relaxed"
                  />
                ) : (
                  <div className="space-y-3">
                    {q.options?.map((opt, optIndex) => (
                      <label 
                        key={optIndex} 
                        className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${
                          answers[q.id] === opt 
                            ? "bg-rose-500/10 border-rose-500" 
                            : "bg-slate-900/50 border-slate-700 hover:border-slate-500"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          required
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={() => handleAnswerChange(q.id, opt)}
                          className="w-5 h-5 text-rose-500 bg-slate-900 border-slate-600 focus:ring-rose-500 focus:ring-offset-slate-900 hidden"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center flex-shrink-0 ${
                          answers[q.id] === opt ? "border-rose-500" : "border-slate-500"
                        }`}>
                          {answers[q.id] === opt && <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />}
                        </div>
                        <span className={`text-base ${answers[q.id] === opt ? "text-white font-medium" : "text-slate-300"}`}>
                          {opt}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          <button
             type="submit"
             disabled={submitting}
             className="w-full mt-10 bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-900 font-extrabold py-5 rounded-2xl flex justify-center items-center gap-3 text-lg transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50"
          >
             {submitting ? "Pushing securely to network..." : <><FaPaperPlane /> Push Exam Submission</>}
          </button>
        </form>
      </div>
    </div>
  );
};
