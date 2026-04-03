import { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { Testimonial } from "../../types";
import { FaQuoteLeft, FaCheckCircle, FaTimesCircle, FaTrash } from "react-icons/fa";
import { LoadingSpinner } from "../../components/LoadingSpinner";

export const ManageTestimonials = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTestimonials = async () => {
    try {
      const q = query(collection(db, "testimonials"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setTestimonials(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Testimonial));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const toggleApproval = async (test: Testimonial) => {
    try {
      await updateDoc(doc(db, "testimonials", test.id), {
        approved: !test.approved
      });
      setTestimonials(prev => prev.map(t => t.id === test.id ? { ...t, approved: !t.approved } : t));
    } catch (err) {
      console.error(err);
      alert("Failed to update approval status.");
    }
  };

  const handleDelete = async (test: Testimonial) => {
    if (!window.confirm("Delete this testimonial permanently?")) return;
    try {
      await deleteDoc(doc(db, "testimonials", test.id));
      setTestimonials(prev => prev.filter(t => t.id !== test.id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete testimonial.");
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <FaQuoteLeft className="text-yellow-400" /> Manage Testimonials
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {testimonials.map(test => (
          <div key={test.id} className={`bg-slate-800 border ${test.approved ? "border-emerald-500/50" : "border-slate-700"} p-6 rounded-2xl flex flex-col relative`}>
            {/* Status Badge */}
            <div className={`absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              test.approved ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
            }`}>
              {test.approved ? <FaCheckCircle /> : <FaTimesCircle />}
              {test.approved ? "Published" : "Pending Approval"}
            </div>

            <p className="text-slate-300 italic mb-6 pr-32">"{test.content}"</p>
            
            <div className="flex items-end justify-between mt-auto">
              <div>
                <p className="text-white font-bold">{test.studentName}</p>
                <p className="text-slate-500 text-sm">Rating: {test.rating} / 5</p>
                <p className="text-slate-500 text-sm text-[10px] mt-1">{new Date(test.createdAt).toLocaleDateString()}</p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleApproval(test)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                    test.approved 
                      ? "bg-slate-700 text-slate-300 hover:bg-slate-600" 
                      : "bg-emerald-500 text-slate-900 hover:bg-emerald-400"
                  }`}
                >
                  {test.approved ? "Unpublish" : "Approve & Publish"}
                </button>
                <button
                  onClick={() => handleDelete(test)}
                  className="p-2 bg-slate-900 text-slate-400 hover:text-red-400 rounded-xl transition-colors border border-slate-700"
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          </div>
        ))}
        {testimonials.length === 0 && <p className="text-slate-400">No testimonials submitted yet.</p>}
      </div>
    </div>
  );
};
