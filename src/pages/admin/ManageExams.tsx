import { useState } from "react";
import { collection, addDoc, doc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FaPlus, FaTrash, FaSave } from "react-icons/fa";
import type { Question } from "../../types";

// Internal draft state holding correct answers before separation
type QuestionDraft = Question & {
  correctAnswer: string;
};

export const ManageExams = () => {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const addQuestion = (type: "text" | "multiple_choice") => {
    const newQuestion: QuestionDraft = {
      id: crypto.randomUUID(),
      text: "",
      type,
      correctAnswer: "",
      ...(type === "multiple_choice" ? { options: ["", ""] } : {})
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<QuestionDraft>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId && q.options) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const addOption = (questionId: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId && q.options) {
        return { ...q, options: [...q.options, ""] };
      }
      return q;
    }));
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId && q.options) {
        return { ...q, options: q.options.filter((_, i) => i !== optionIndex) };
      }
      return q;
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.length === 0) {
      setError("Please add at least one question.");
      return;
    }
    
    // Validate empty fields
    for (const q of questions) {
      if (!q.text.trim()) {
        setError("All questions must have text.");
        return;
      }
      if (!q.correctAnswer.trim()) {
        setError("All questions must have a defined correct answer.");
        return;
      }
      if (q.type === "multiple_choice" && q.options) {
        if (q.options.some(opt => !opt.trim())) {
          setError("All multiple choice options must have text.");
          return;
        }
        if (!q.options.includes(q.correctAnswer)) {
          setError(`Question "${q.text}" correct answer must exactly match one of its options.`);
          return;
        }
      }
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // 1. Separate public questions from private answer keys
      const publicQuestions: Question[] = [];
      const answerKey: Record<string, string> = {};

      questions.forEach((q) => {
        answerKey[q.id] = q.correctAnswer;
        const publicQ: Question = {
          id: q.id,
          text: q.text,
          type: q.type,
          ...(q.type === "multiple_choice" ? { options: q.options } : {})
        };
        publicQuestions.push(publicQ);
      });

      // 2. Create the Exam document
      const examRef = await addDoc(collection(db, "exams"), {
        title,
        questions: publicQuestions,
        createdAt: new Date().toISOString()
      });

      // 3. Write securely to the answerKey subcollection using the newly generated exam ID
      await setDoc(doc(db, "exams", examRef.id, "answerKey", "data"), answerKey);

      // Reset form
      setTitle("");
      setQuestions([]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);

    } catch (err: any) {
      console.error("Failed to create exam:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 w-full max-w-4xl mx-auto pb-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Exam Builder</h1>
        <p className="text-slate-400">Construct complex exams with native subcollection security masking.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-medium flex justify-between items-center">
          {error}
          <button onClick={() => setError(null)}><FaTrash className="text-red-500 hover:text-red-400" /></button>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
          Exam securely deployed to the platform!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-sm">
          <label className="block text-slate-300 font-bold mb-2">Exam Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Advanced Calculus Midterm"
            className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors"
          />
        </div>

        <div className="space-y-6">
          {questions.map((q, index) => (
            <div key={q.id} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-sm relative group">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-slate-700 text-slate-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Question {index + 1} • {q.type === 'text' ? 'Free Response' : 'Multiple Choice'}
                </span>
                <button
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  className="text-slate-500 hover:text-red-400 transition-colors"
                >
                  <FaTrash />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm font-semibold mb-1">Question Prompt</label>
                  <input
                    type="text"
                    required
                    value={q.text}
                    onChange={e => updateQuestion(q.id, { text: e.target.value })}
                    placeholder="Enter the question..."
                    className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-rose-500 transition-colors"
                  />
                </div>

                {q.type === "multiple_choice" && q.options && (
                  <div className="pl-4 py-2 border-l-2 border-slate-700 space-y-3">
                    <label className="block text-slate-400 text-sm font-semibold">Options</label>
                    {q.options.map((opt, optIndex) => (
                      <div key={optIndex} className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={e => updateOption(q.id, optIndex, e.target.value)}
                          placeholder={`Option ${optIndex + 1}`}
                          className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                        />
                        {q.options!.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(q.id, optIndex)}
                            className="text-slate-600 hover:text-red-400"
                          >
                            <FaTrash size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(q.id)}
                      className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium mt-2"
                    >
                      <FaPlus size={10} /> Add Option
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-emerald-400 text-sm font-semibold mb-1">
                    Correct Answer (Hidden from Students)
                  </label>
                  <input
                    type="text"
                    required
                    value={q.correctAnswer}
                    onChange={e => updateQuestion(q.id, { correctAnswer: e.target.value })}
                    placeholder={q.type === 'multiple_choice' ? "Must exactly match one option above" : "Target keyword/solution"}
                    className="w-full bg-emerald-900/10 border border-emerald-500/30 text-emerald-100 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-emerald-500/50"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => addQuestion("text")}
            className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 py-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 transition-all shadow-sm"
          >
            <FaPlus className="text-xl" /> Free Response
          </button>
          
          <button
            type="button"
            onClick={() => addQuestion("multiple_choice")}
            className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 py-4 rounded-2xl font-bold flex flex-col items-center justify-center gap-2 transition-all shadow-sm"
          >
            <FaPlus className="text-xl" /> Multiple Choice
          </button>
        </div>

        <button
          type="submit"
          disabled={loading || questions.length === 0}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? "Deploying Exam Sequence..." : <><FaSave /> Publish Exam</>}
        </button>
      </form>
    </div>
  );
};
