import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaUserGraduate, FaChevronLeft, FaCheckCircle, FaPen, FaSave, FaExclamationCircle } from "react-icons/fa";
import type { AppUser, Submission, Exam } from "../../types";

export const StudentDetails = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState<AppUser | null>(null);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
    const [activeExam, setActiveExam] = useState<Exam | null>(null);
    const [gradingLoading, setGradingLoading] = useState(false);
    
    // Local state for grading
    const [localScores, setLocalScores] = useState<Record<string, number>>({});
    const [localFeedback, setLocalFeedback] = useState<Record<string, string>>({});

    useEffect(() => {
        const fetchStudentData = async () => {
            if (!studentId) return;
            try {
                const studentDoc = await getDoc(doc(db, "users", studentId));
                if (studentDoc.exists()) {
                    setStudent({ id: studentDoc.id, ...studentDoc.data() } as AppUser);
                }

                const q = query(collection(db, "submissions"), where("studentId", "==", studentId));
                const subSnap = await getDocs(q);
                setSubmissions(subSnap.docs.map(d => ({ id: d.id, ...d.data() } as Submission)));
            } catch (error) {
                console.error("Error fetching student details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStudentData();
    }, [studentId]);

    const handleSelectSubmission = async (sub: Submission) => {
        setSelectedSub(sub);
        setGradingLoading(true);
        setLocalScores(sub.questionScores || {});
        setLocalFeedback(sub.feedback || {});

        try {
            const examDoc = await getDoc(doc(db, "exams", sub.examId));
            if (examDoc.exists()) {
                setActiveExam({ id: examDoc.id, ...examDoc.data() } as Exam);
            }
        } catch (error) {
            console.error("Error fetching exam:", error);
        } finally {
            setGradingLoading(false);
        }
    };

    const handleSaveGrades = async () => {
        if (!selectedSub || !activeExam) return;
        setGradingLoading(true);

        try {
            const totalScore = Object.values(localScores).reduce((acc, score) => acc + (score || 0), 0);
            const subRef = doc(db, "submissions", selectedSub.id);
            
            await updateDoc(subRef, {
                questionScores: localScores,
                feedback: localFeedback,
                score: totalScore,
                graded: true
            });

            // Update local state
            setSubmissions(prev => prev.map(s => s.id === selectedSub.id ? {
                ...s,
                questionScores: localScores,
                feedback: localFeedback,
                score: totalScore,
                graded: true
            } : s));
            
            alert("Grades saved successfully!");
        } catch (error) {
            console.error("Error saving grades:", error);
            alert("Failed to save grades.");
        } finally {
            setGradingLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!student) return <div className="p-8 text-white">Student not found.</div>;

    return (
        <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
            <button 
                onClick={() => navigate("/admin/students")}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors group"
            >
                <FaChevronLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Students
            </button>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Left: Student Info & Submissions List */}
                <div className="w-full lg:w-1/3 space-y-6">
                    <div className="bg-slate-800 border border-slate-700 rounded-3xl p-8 shadow-xl">
                        <div className="flex items-center gap-5 mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-yellow-400/10 flex items-center justify-center text-yellow-400 border border-yellow-400/20 text-3xl">
                                <FaUserGraduate />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white tracking-tight">{student.name}</h1>
                                <p className="text-slate-400 text-sm font-medium">{student.email}</p>
                            </div>
                        </div>
                        <div className="pt-6 border-t border-slate-700/50 flex justify-between items-center text-xs uppercase tracking-widest font-bold text-slate-500">
                            <span>Exams Taken</span>
                            <span className="text-white bg-slate-700 px-3 py-1 rounded-full">{submissions.length}</span>
                        </div>
                    </div>

                    <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden shadow-xl">
                        <div className="p-6 border-b border-slate-700 bg-slate-800/50">
                            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Exam History</h2>
                        </div>
                        <div className="divide-y divide-slate-700/50">
                            {submissions.length > 0 ? (
                                submissions.map((sub) => (
                                    <button
                                        key={sub.id}
                                        onClick={() => handleSelectSubmission(sub)}
                                        className={`w-full text-left p-6 transition-all border-l-4 ${
                                            selectedSub?.id === sub.id 
                                            ? "bg-slate-700/40 border-yellow-400" 
                                            : "hover:bg-slate-700/20 border-transparent"
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-white">{sub.examTitle}</h3>
                                            {sub.graded ? (
                                                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-black border border-emerald-500/30 uppercase">Graded</span>
                                            ) : (
                                                <span className="bg-amber-500/20 text-amber-500 text-[10px] px-2 py-0.5 rounded-full font-black border border-amber-500/30 uppercase">Pending</span>
                                            )}
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <p className="text-xs text-slate-500 font-medium italic">{new Date(sub.submittedAt).toLocaleDateString()}</p>
                                            {sub.graded && <span className="text-sm font-black text-white">{sub.score} Pts</span>}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="p-10 text-center text-slate-500 italic">No exams submitted.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Grading Interface */}
                <div className="w-full lg:flex-1">
                    {!selectedSub ? (
                        <div className="bg-slate-800/30 border border-slate-700/50 rounded-[2.5rem] p-20 flex flex-col items-center justify-center text-center backdrop-blur-sm h-full min-h-[400px]">
                            <div className="w-20 h-20 rounded-full bg-slate-700/50 flex items-center justify-center text-slate-500 mb-6 border border-slate-600/30 shadow-inner">
                                <FaPen className="text-3xl" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-300 mb-2">Select an Exam</h2>
                            <p className="text-slate-500 max-w-xs">Pick a submission from the history list to start grading individual questions.</p>
                        </div>
                    ) : (
                        <div className="bg-slate-800 border border-slate-700 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border-t-8 border-t-yellow-400 transition-all duration-300">
                            <div className="p-8 md:p-10 border-b border-slate-700 bg-slate-900/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h2 className="text-3xl font-black text-white mb-2">{selectedSub.examTitle}</h2>
                                    <p className="text-slate-400 font-medium tracking-wide">Detailed Student Submission Review</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={handleSaveGrades}
                                        disabled={gradingLoading}
                                        className="inline-flex items-center gap-3 px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 rounded-2xl transition-all font-black text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(250,204,21,0.2)] active:scale-95 disabled:opacity-50"
                                    >
                                        <FaSave /> {gradingLoading ? "Saving..." : "Save Grades"}
                                    </button>
                                </div>
                            </div>

                            <div className="p-8 md:p-10 space-y-10">
                                {gradingLoading && !activeExam ? (
                                    <LoadingSpinner />
                                ) : activeExam ? (
                                    activeExam.questions.map((q, i) => (
                                        <div key={q.id} className="bg-slate-900/60 rounded-3xl p-6 md:p-8 border border-slate-700/50 hover:border-slate-500/50 transition-colors shadow-sm">
                                            <div className="flex justify-between items-start mb-6 gap-4">
                                                <h3 className="text-xl font-bold text-slate-100 flex-1">
                                                    <span className="text-yellow-400 mr-3 font-black italic">Q{i + 1}.</span> {q.text}
                                                </h3>
                                                <div className="shrink-0 flex items-center gap-3 bg-slate-800 p-2 pl-4 rounded-xl border border-slate-700 shadow-inner">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Score</span>
                                                    <input
                                                        type="number"
                                                        value={localScores[q.id] || 0}
                                                        onChange={(e) => setLocalScores({ ...localScores, [q.id]: parseInt(e.target.value) || 0 })}
                                                        className="w-16 bg-slate-900 border border-slate-700 rounded-lg py-1 px-2 text-white font-black text-center focus:outline-none focus:border-yellow-400 transition-colors"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-inner group">
                                                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] mb-3 block group-hover:text-yellow-400 transition-colors">Student's Answer</span>
                                                    <p className="text-slate-200 font-mono text-lg break-words">{selectedSub.answers[q.id] || "No answer provided."}</p>
                                                </div>

                                                <div className="relative">
                                                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] mb-2 block pl-2">Instructor Feedback</span>
                                                    <textarea
                                                        value={localFeedback[q.id] || ""}
                                                        onChange={(e) => setLocalFeedback({ ...localFeedback, [q.id]: e.target.value })}
                                                        placeholder="Add specific constructive feedback for this question..."
                                                        className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 px-6 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-medium text-sm min-h-[100px] shadow-sm resize-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10">
                                        <FaExclamationCircle className="text-rose-500 text-4xl mb-4 mx-auto" />
                                        <p className="text-rose-400 font-bold uppercase tracking-widest text-sm">Error Loading Exam Questions</p>
                                    </div>
                                )}
                            </div>
                            
                            <div className="bg-slate-900/60 p-8 border-t border-slate-700 flex flex-col md:flex-row justify-between items-center gap-6">
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20 text-xl font-black">
                                     <FaCheckCircle />
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Calculated Total</p>
                                     <span className="text-2xl font-black text-white">{Object.values(localScores).reduce((a, b) => a + b, 0)} Points</span>
                                  </div>
                               </div>
                               <button 
                                  onClick={handleSaveGrades}
                                  disabled={gradingLoading}
                                  className="w-full md:w-auto px-10 py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-[0_10px_20px_rgba(250,204,21,0.15)] hover:shadow-[0_15px_30px_rgba(250,204,21,0.2)] active:scale-95 disabled:opacity-50"
                               >
                                  Submit Final Evaluation
                               </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
