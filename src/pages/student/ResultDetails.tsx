import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaChevronLeft, FaCheckCircle, FaExclamationCircle, FaGraduationCap, FaQuoteLeft, FaCheck } from "react-icons/fa";
import type { Submission, Exam } from "../../types";

export const ResultDetails = () => {
    const { submissionId } = useParams();
    const navigate = useNavigate();
    const [submission, setSubmission] = useState<Submission | null>(null);
    const [exam, setExam] = useState<Exam | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResultDetails = async () => {
            if (!submissionId) return;
            try {
                const subDoc = await getDoc(doc(db, "submissions", submissionId));
                if (subDoc.exists()) {
                    const subData = { id: subDoc.id, ...subDoc.data() } as Submission;
                    setSubmission(subData);

                    const examDoc = await getDoc(doc(db, "exams", subData.examId));
                    if (examDoc.exists()) {
                        setExam({ id: examDoc.id, ...examDoc.data() } as Exam);
                    }
                }
            } catch (error) {
                console.error("Error fetching result details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchResultDetails();
    }, [submissionId]);

    if (loading) return <LoadingSpinner />;
    if (!submission || !exam) {
        return (
            <div className="p-8 text-center bg-slate-900 min-h-screen">
                <FaExclamationCircle className="text-rose-500 text-5xl mb-6 mx-auto" />
                <h2 className="text-2xl font-black text-white mb-4">Result Not Found</h2>
                <button onClick={() => navigate("/student/results")} className="text-yellow-400 hover:underline font-bold uppercase tracking-widest text-sm italic">Back to My Results</button>
            </div>
        );
    }

    return (
        <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
            <button 
                onClick={() => navigate("/student/results")}
                className="flex items-center gap-2 text-slate-500 hover:text-white mb-10 transition-colors group font-black text-sm uppercase tracking-widest italic"
            >
                <FaChevronLeft className="group-hover:-translate-x-1 transition-transform" /> Back to My Results
            </button>

            <div className="max-w-5xl mx-auto space-y-12">
                {/* Hero Header Section */}
                <div className="bg-slate-800 border border-slate-700/50 rounded-[3rem] p-10 md:p-14 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-amber-500" />
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-400/5 rounded-full blur-[60px]" />
                    
                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-10">
                        <div className="flex-1">
                            <div className="inline-flex items-center gap-3 bg-slate-900/50 px-4 py-2 rounded-xl mb-6 border border-slate-700/50 shadow-inner overflow-hidden">
                                <FaGraduationCap className="text-yellow-400" />
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 whitespace-nowrap">Examination Summary</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 leading-[1.1] tracking-tight uppercase group-hover:scale-[1.02] transition-transform origin-left">{exam.title}</h1>
                            <p className="text-slate-400 text-base md:text-lg font-medium leading-relaxed max-w-2xl italic">Successfully graded performance review. View your specific question scores and instructor notes below.</p>
                        </div>
                        
                        <div className="shrink-0 flex flex-col items-center">
                            <div className="w-32 h-32 md:w-44 md:h-44 rounded-[2.5rem] bg-yellow-400 flex flex-col items-center justify-center text-slate-900 border-4 border-yellow-200 shadow-[0_20px_40px_rgba(251,191,36,0.25)] relative group-hover:rotate-3 transition-transform">
                                <div className="absolute top-2 left-2 w-full h-full bg-yellow-200 -z-10 rounded-[2.5rem] opacity-50 blur-sm translate-x-2 translate-y-2 group-hover:translate-x-3 group-hover:translate-y-3 transition-transform" />
                                <span className="text-5xl md:text-7xl font-black leading-none">{submission.score}</span>
                                <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] mt-1 opacity-70">Total Points</span>
                            </div>
                            <div className="mt-8 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-6 py-2 rounded-full whitespace-nowrap">
                                <FaCheckCircle className="text-emerald-500 text-sm" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Official Result</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 pt-10 border-t border-slate-700/50 grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Attempted At</p>
                            <p className="text-slate-200 text-sm font-bold uppercase tracking-tight italic">{new Date(submission.submittedAt).toLocaleTimeString()}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Date</p>
                            <p className="text-slate-200 text-sm font-bold uppercase tracking-tight italic">{new Date(submission.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Status</p>
                            <p className="text-emerald-400 text-sm font-black uppercase tracking-widest shadow-sm">Verified Graded</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Student</p>
                            <p className="text-slate-200 text-sm font-bold uppercase tracking-tight italic">{submission.studentName}</p>
                        </div>
                    </div>
                </div>

                {/* Submissions Details per Question */}
                <div className="space-y-8">
                    <h2 className="text-2xl font-black text-white ml-2 flex items-center gap-4 mb-10 translate-y-2">
                        Detailed Question Performance
                        <div className="flex-1 h-px bg-slate-800" />
                    </h2>

                    {exam.questions.map((q, i) => {
                        const score = submission.questionScores?.[q.id] || 0;
                        const feedback = submission.feedback?.[q.id];
                        const answer = submission.answers[q.id] || "No Answer Provided";

                        return (
                            <div key={q.id} className="bg-slate-800/40 border border-slate-700/50 rounded-[2.5rem] p-8 md:p-12 hover:bg-slate-800/60 transition-all shadow-xl group border-l-8 border-l-transparent hover:border-l-yellow-400">
                                <div className="flex flex-col md:flex-row justify-between gap-8 mb-10">
                                    <div className="flex-1">
                                        <div className="flex items-start gap-4 mb-2">
                                            <span className="text-yellow-400 font-black italic text-3xl md:text-4xl leading-none -translate-y-1">Q{i + 1}.</span>
                                            <h3 className="text-xl md:text-2xl font-black text-white leading-snug tracking-tight uppercase">{q.text}</h3>
                                        </div>
                                    </div>
                                    <div className="shrink-0">
                                        <div className="inline-flex flex-col items-center min-w-[80px] bg-slate-900 border border-slate-700/50 p-4 rounded-3xl shadow-inner group-hover:scale-110 transition-transform origin-bottom">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Score</span>
                                            <span className="text-3xl font-black text-white leading-none">{score}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <div className="bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border border-slate-700/50 shadow-inner group/inner">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-6 h-6 rounded-lg bg-yellow-400/10 flex items-center justify-center text-yellow-400 border border-yellow-400/20 text-[10px]">
                                                <FaCheck />
                                            </div>
                                            <span className="text-[11px] text-slate-400 uppercase font-black tracking-[0.2em] group-hover/inner:text-yellow-400 transition-colors">Submitted Answer</span>
                                        </div>
                                        <p className="text-base md:text-lg text-slate-200 font-mono leading-relaxed pl-2">{answer}</p>
                                    </div>

                                    {feedback && (
                                        <div className="bg-emerald-500/5 p-6 md:p-8 rounded-[2rem] border border-emerald-500/20 shadow-xl relative overflow-hidden group/feedback">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50" />
                                            <FaQuoteLeft className="absolute -top-4 -right-2 text-6xl text-emerald-500/5 -rotate-12 transition-transform group-hover/feedback:scale-125" />
                                            
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 border border-emerald-500/30 text-xs">
                                                    <FaQuoteLeft />
                                                </div>
                                                <span className="text-[11px] text-emerald-500 uppercase font-black tracking-[0.2em]">Instructor Note</span>
                                            </div>
                                            <p className="text-sm md:text-base text-slate-300 font-medium leading-relaxed italic pl-2">{feedback}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
                
                <div className="py-20 text-center flex flex-col items-center">
                    <div className="w-32 h-1 bg-slate-800 rounded-full mb-10" />
                    <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px] italic">Congratulations on completing your review</p>
                </div>
            </div>
        </div>
    );
};
