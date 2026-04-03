import { useState, useEffect, useRef } from "react";
import { collection, query, orderBy, onSnapshot, addDoc, setDoc, doc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import type { ChatMessage } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { FaPaperPlane, FaRobot, FaUserCircle } from "react-icons/fa";

export const AIAssistant = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    // We mount chronological snapshot listener right onto the subcollection
    const q = query(
      collection(db, "chats", user.uid, "messages"),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ChatMessage);
      setMessages(fetched);
      setLoading(false);
      
      // Auto-scroller
      setTimeout(() => {
         if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
         }
      }, 100);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || sending) return;

    const userText = input.trim();
    setInput("");
    setSending(true);
    setError(null);

    try {
      // 1. Ensure master ChatSession is touched to keep updatedAt tracking alive
      await setDoc(doc(db, "chats", user.uid), {
        userId: user.uid,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // 2. Add local User message explicitly to subcollection
      const messagesRef = collection(db, "chats", user.uid, "messages");
      await addDoc(messagesRef, {
        role: "user",
        content: userText,
        timestamp: new Date().toISOString()
      });

      // 3. Construct block payload dynamically omitting 'id' properties 
      // (OpenAI purely maps exact syntax matching "role" and "content")
      const payloadHistory = [...messages, { role: "user", content: userText }].map(m => ({
        role: m.role,
        content: m.content
      }));

      // 4. Send the fully mapped Chronological Array explicitly to Vercel Endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadHistory })
      });

      if (!response.ok) {
         throw new Error("Failed to reach AI Tutor Network");
      }

      const data = await response.json();
      
      // 5. Instantly Append received Assistant response right into DB subcollection natively
      await addDoc(messagesRef, {
        role: "assistant",
        content: data.content,
        timestamp: new Date().toISOString()
      });
      
    } catch (err) {
      console.error("Chat Failed:", err);
      setError("Failed to reach Assistant Protocol. Please try again.");
    } finally {
      setSending(false);
      setTimeout(() => {
         if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 100);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700">
      
      {/* Header bar */}
      <div className="bg-slate-800 p-6 border-b border-slate-700 shadow-sm shrink-0 flex items-center justify-between">
         <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center rounded-xl">
             <FaRobot className="text-xl" />
           </div>
           <div>
             <h1 className="text-xl font-bold text-white">Advanced Mathematics Tutor</h1>
             <p className="text-slate-400 text-sm font-medium tracking-wide">AI Assistant Engine</p>
           </div>
         </div>
         {sending && <span className="text-rose-400 text-sm font-bold tracking-widest animate-pulse">Thinking...</span>}
      </div>

      {/* Main chat boundary mapping KaTeX */}
      <div ref={scrollRef} className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6 bg-slate-900/50 scroll-smooth">
         {messages.length === 0 ? (
           <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
             <FaRobot className="text-6xl text-slate-600 mb-6" />
             <p className="text-xl font-semibold text-slate-300">Start solving complex problems!</p>
             <p className="text-slate-500 max-w-sm mt-3 leading-relaxed">
               I can assist you with understanding calculus derivatives, graphing formulas, or breaking down linear algebra natively.
             </p>
           </div>
         ) : (
           messages.map((msg) => (
             <div 
               key={msg.id} 
               className={`flex items-end gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
             >
               <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                 msg.role === "user" ? "bg-slate-700 text-slate-400" : "bg-rose-500 text-white"
               }`}>
                 {msg.role === "user" ? <FaUserCircle size={18} /> : <FaRobot size={18} />}
               </div>
               
               <div className={`max-w-[85%] md:max-w-[75%] p-4 rounded-2xl shadow-sm ${
                 msg.role === "user" 
                   ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-100 rounded-br-sm" 
                   : "bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-sm prose prose-invert prose-p:leading-relaxed prose-pre:bg-slate-900 max-w-none prose-math:text-rose-300 prose-a:text-rose-400"
               }`}>
                  {msg.role === "assistant" ? (
                    <ReactMarkdown 
                      remarkPlugins={[remarkMath]} 
                      rehypePlugins={[rehypeKatex]}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  )}
                  <span className="block text-[10px] opacity-40 mt-3 font-mono text-right w-full uppercase tracking-wider">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
               </div>
             </div>
           ))
         )}
      </div>

      {/* Blocking Submission layer */}
      {error && (
        <div className="mx-4 md:mx-6 mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold flex justify-between items-center shadow-sm shrink-0">
           {error}
           <button onClick={() => setError(null)} className="text-rose-500 hover:text-white transition-colors">
             Dismiss
           </button>
        </div>
      )}
      <form onSubmit={handleSend} className="p-4 md:p-6 bg-slate-800 border-t border-slate-700 shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] mt-auto relative z-10 w-full">
         <div className="flex gap-4 max-w-5xl mx-auto items-end relative">
           <textarea
             rows={1}
             disabled={sending}
             value={input}
             onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = 'auto'; // Auto-resize height trick securely wired
                e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
             }}
             onKeyDown={(e) => {
               if (e.key === 'Enter' && !e.shiftKey) {
                 e.preventDefault();
                 handleSend(e);
               }
             }}
             placeholder="Discuss limits, derivation, or complex formulas explicitly..."
             className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-2xl px-5 py-4 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-colors resize-none disabled:opacity-50 overflow-y-auto"
             style={{ minHeight: '56px', maxHeight: '150px' }}
           />
           <button
             type="submit"
             disabled={!input.trim() || sending}
             className="h-14 w-14 bg-rose-500 hover:bg-rose-600 disabled:bg-slate-700 text-white font-bold rounded-2xl flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
           >
             <FaPaperPlane className={input.trim() && !sending ? "animate-pulse" : ""} />
           </button>
         </div>
      </form>
    </div>
  );
};
