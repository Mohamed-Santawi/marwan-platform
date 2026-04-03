import { useState, useEffect } from "react";
import { collection, query, getDocs, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { Submission, Exam, AnswerKey } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaCheckCircle, FaTimesCircle, FaSave, FaClipboardList, FaSearch } from "react-icons/fa";

export const GradeExams = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "graded">("pending");
  
  // Grading State
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [activeKey, setActiveKey] = useState<AnswerKey | null>(null);
  
  const [scoreDraft, setScoreDraft] = useState<string>("");
  const [feedbackDraft, setFeedbackDraft] = useState<Record<string, string>>({});
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const q = query(collection(db, "submissions"));
      const snap = await getDocs(q);
      setSubmissions(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Submission));
    } catch (error) {
      console.error("Failed to load submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  const openSubmission = async (sub: Submission) => {
    setSelectedSub(sub);
    setScoreDraft(sub.score !== null ? String(sub.score) : "");
    setFeedbackDraft(sub.feedback || {});
    setActiveExam(null);
    setActiveKey(null);
    setSaveLoading(true);

    try {
      // 1. Fetch original Exam formatting
      const examDoc = await getDoc(doc(db, "exams", sub.examId));
      if (examDoc.exists()) setActiveExam({ id: examDoc.id, ...examDoc.data() } as Exam);

      // 2. Fetch secured Answer Key
      const keyDoc = await getDoc(doc(db, "exams", sub.examId, "answerKey", "data"));
      if (keyDoc.exists()) setActiveKey(keyDoc.data() as AnswerKey);

    } catch (error) {
      console.error("Failed to load active exam details", error);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleSaveGrade = async () => {
    if (!selectedSub) return;
    setSaveLoading(true);

    try {
      const subRef = doc(db, "submissions", selectedSub.id);
      const payload = {
        score: parseFloat(scoreDraft) || 0,
        feedback: feedbackDraft,
        graded: true
      };

      await setDoc(subRef, payload, { merge: true });

      // Update local state
      setSubmissions(submissions.map(s => s.id === selectedSub.id ? { ...s, ...payload } : s));
      setSelectedSub(null);
    } catch (error) {
      console.error("Failed to save grade:", error);
      alert("Failed to save grade. Admin rule error?");
    } finally {
      setSaveLoading(false);
    }
  };

  const viewSubmissions = submissions.filter(s => filter === "pending" ? !s.graded : s.graded);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Grading Dashboard</h1>
          <p className="text-slate-400">Review student payloads, apply scores, and attach rejection contexts.</p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-700">
          <button
            onClick={() => setFilter("pending")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${filter === "pending" ? "bg-rose-500 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            Needs Grading
          </button>
          <button
            onClick={() => setFilter("graded")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${filter === "graded" ? "bg-emerald-500 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row gap-8 items-start">
        {/* Left Side: Submissions List */}
        <div className="w-full xl:w-1/3 flex flex-col gap-4">
          {viewSubmissions.length === 0 ? (
            <div className="p-10 text-center bg-slate-800/30 border border-slate-700/50 rounded-2xl">
              <FaClipboardList className="text-4xl text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 font-medium tracking-wide">No {filter} submissions.</p>
            </div>
          ) : (
            viewSubmissions.map((sub) => (
              <button
                key={sub.id}
                onClick={() => openSubmission(sub)}
                className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 ${
                  selectedSub?.id === sub.id 
                    ? "bg-slate-800 border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.15)] ring-1 ring-rose-500" 
                    : "bg-slate-800/50 border-slate-700 hover:border-slate-500 hover:bg-slate-800"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-bold leading-tight">{sub.studentName}</h3>
                  {sub.graded ? (
                    <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-1 rounded font-bold">{sub.score} Pts</span>
                  ) : (
                    <span className="bg-yellow-500/20 text-yellow-400 text-xs px-2 py-1 rounded font-bold">Pending</span>
                  )}
                </div>
                <p className="text-slate-400 text-sm font-medium line-clamp-1">{sub.examTitle}</p>
                <p className="text-slate-500 text-xs mt-2 font-mono">
                  Submitted: {new Date(sub.submittedAt).toLocaleDateString()}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Right Side: Grading Viewer */}
        <div className="w-full xl:flex-1">
          {!selectedSub ? (
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-3xl p-16 flex flex-col items-center justify-center text-center">
               <FaSearch className="text-6xl text-slate-600 mb-6" />
               <h2 className="text-2xl font-bold text-slate-300 mb-2">Select a Submission</h2>
               <p className="text-slate-500">Pick a student's exam from the list to reveal their answers securely.</p>
            </div>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-3xl shadow-xl overflow-hidden flex flex-col h-full">
              {/* Header */}
              <div className="bg-slate-900/50 p-6 border-b border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
                 <div>
                   <h2 className="text-2xl font-bold text-white mb-1">{selectedSub.studentName}'s Payload</h2>
                   <p className="text-slate-400 font-medium">Exam: {selectedSub.examTitle}</p>
                 </div>
                 <div className="flex items-center gap-3">
                   <input 
                     type="number"
                     placeholder="Total Score"
                     value={scoreDraft}
                     onChange={e => setScoreDraft(e.target.value)}
                     className="w-32 bg-slate-900 border border-slate-700 text-white font-bold text-lg px-4 py-2 rounded-xl focus:outline-none focus:border-rose-500 text-center"
                   />
                   <button 
                     onClick={handleSaveGrade}
                     disabled={saveLoading}
                     className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-2 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50"
                   >
                     {saveLoading ? "Syncing..." : <><FaSave /> Publish</>}
                   </button>
                 </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-8">
                {activeExam && activeKey ? activeExam.questions.map((q, i) => {
                  const studentAnswer = selectedSub.answers[q.id] || "No Answer Provided";
                  const correctAnswer = activeKey[q.id];
                  const isMatch = studentAnswer.toLowerCase().trim() === correctAnswer.toLowerCase().trim();

                  return (
                    <div key={q.id} className="bg-slate-900/40 rounded-2xl p-5 border border-slate-700/50">
                       <div className="flex justify-between items-start mb-4">
                         <h3 className="text-slate-200 font-semibold mb-2">
                           <span className="text-slate-500 mr-2">Q{i+1}.</span> {q.text}
                         </h3>
                         {isMatch ? <FaCheckCircle className="text-emerald-500 shrink-0 mt-1" /> : <FaTimesCircle className="text-rose-500 shrink-0 mt-1" />}
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                         <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                           <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1 block">Student Answer</span>
                           <span className={`font-mono text-sm ${isMatch ? 'text-emerald-400' : 'text-rose-400'}`}>{studentAnswer}</span>
                         </div>
                         <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                           <span className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1 block">Answer Key</span>
                           <span className="font-mono text-sm text-emerald-400">{correctAnswer}</span>
                         </div>
                       </div>

                       <div className="mt-4">
                         <label className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2 block">Admin Feedback Context</label>
                         <textarea 
                           rows={2}
                           placeholder="Explain why this is wrong, or leave blank if correct..."
                           value={feedbackDraft[q.id] || ""}
                           onChange={e => setFeedbackDraft({ ...feedbackDraft, [q.id]: e.target.value })}
                           className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none mb-1"
                         />
                       </div>
                    </div>
                  );
                }) : (
                  <div className="py-20 text-center text-slate-500 flex flex-col items-center">
                     <LoadingSpinner />
                     <p className="mt-4">Retrieving Exam Matrix and Secure Keys...</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
