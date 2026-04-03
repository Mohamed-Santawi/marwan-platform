import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, limit, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import { deriveThumbnail } from "../../lib/cloudinary";
import type { Video, Book } from "../../types";
import { BookCard } from "../../components/BookCard";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaPlayCircle, FaArrowRight, FaVideo, FaBook, FaStar } from "react-icons/fa";

export const StudentDashboard = () => {
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(true);
  
  const [recentVideos, setRecentVideos] = useState<Video[]>([]);
  const [recentBooks, setRecentBooks] = useState<Book[]>([]);
  const [continueWatching, setContinueWatching] = useState<{video: Video, progress: number}[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // 1. Fetch Recently Added Videos
        const qVideos = query(collection(db, "videos"), orderBy("createdAt", "desc"), limit(4));
        const videoSnap = await getDocs(qVideos);
        setRecentVideos(videoSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Video));

        // 2. Fetch Recently Added Books
        const qBooks = query(collection(db, "books"), orderBy("createdAt", "desc"), limit(3));
        const bookSnap = await getDocs(qBooks);
        setRecentBooks(bookSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Book));

        // 3. Fetch Continue Watching
        const qHistory = query(
          collection(db, "users", user.uid, "watchHistory"),
          orderBy("watchedAt", "desc"),
          limit(3)
        );
        const historySnap = await getDocs(qHistory);
        
        if (!historySnap.empty) {
          const historyPromises = historySnap.docs.map(async (hDoc) => {
            const data = hDoc.data();
            const videoId = hDoc.id;
            const vDoc = await getDoc(doc(db, "videos", videoId));
            if (vDoc.exists()) {
               return {
                 video: { id: vDoc.id, ...vDoc.data() } as Video,
                 progress: data.progress as number
               };
            }
            return null;
          });

          const resolvedHistory = await Promise.all(historyPromises);
          // Filter out nulls (deleted videos)
          setContinueWatching(resolvedHistory.filter(Boolean) as {video: Video, progress: number}[]);
        }

      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome back, {userData?.fullName?.split(' ')[0] || userData?.name?.split(' ')[0] || "Student"}!
        </h1>
        <p className="text-slate-400">Continue your learning journey right where you left off.</p>
      </div>

      {continueWatching.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <FaPlayCircle className="text-rose-500" /> Continue Watching
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {continueWatching.map((item) => (
              <Link 
                key={item.video.id} 
                to={`/student/videos/${item.video.id}`}
                className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm group hover:shadow-xl hover:border-rose-500/50 transition-all duration-300 flex items-center p-3"
              >
                <div className="relative w-32 aspect-video bg-black rounded-lg overflow-hidden shrink-0">
                  <img 
                    src={deriveThumbnail(item.video.cloudinaryPublicId)} 
                    alt={item.video.title} 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center backdrop-blur-sm group-hover:bg-rose-500 transition-colors">
                         <FaPlayCircle className="text-sm" />
                     </div>
                  </div>
                </div>
                <div className="ml-4 flex-1 min-w-0 pr-2">
                  <h3 className="text-white font-bold text-sm mb-1 truncate">{item.video.title}</h3>
                  <p className="text-xs text-slate-400">
                    Resuming at {Math.floor(item.progress / 60)}:{(Math.floor(item.progress % 60)).toString().padStart(2, '0')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
             <FaVideo className="text-blue-500" /> New Video Lessons
          </h2>
          <Link to="/student/videos" className="text-sm text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 transition-colors">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>
        
        {recentVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentVideos.map((video) => (
              <Link 
                key={video.id} 
                to={`/student/videos/${video.id}`}
                className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm group hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-video bg-black border-b border-slate-700">
                  <img src={deriveThumbnail(video.cloudinaryPublicId)} alt={video.title} className="w-full h-full object-cover opacity-80" />
                </div>
                <div className="p-4 flex-1">
                  <h3 className="text-white font-bold text-base mb-1 line-clamp-2">{video.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 text-center text-slate-500">
            No videos uploaded yet.
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
             <FaBook className="text-purple-500" /> Recently Added Books
          </h2>
          <Link to="/student/books" className="text-sm text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 transition-colors">
            View All <FaArrowRight className="text-xs" />
          </Link>
        </div>

        {recentBooks.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {recentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 text-center text-slate-500">
            No books uploaded yet.
          </div>
        )}
      </section>

      {/* Leave a Review Section */}
      <section className="mt-12 bg-slate-800 border border-slate-700 rounded-3xl p-8">
         <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FaStar className="text-yellow-400" /> Leave a Review
         </h2>
         <p className="text-slate-400 mb-6">Your feedback helps us improve and helps other students make the right choice.</p>
         
         <form 
           onSubmit={async (e) => {
             e.preventDefault();
             const form = e.target as HTMLFormElement;
             const content = (form.elements.namedItem('content') as HTMLTextAreaElement).value;
             const ratingStr = (form.elements.namedItem('rating') as HTMLSelectElement).value;
             if (!content || !ratingStr) return;
             
             try {
                await addDoc(collection(db, "testimonials"), {
                  studentId: user?.uid,
                  studentName: userData?.fullName || userData?.name || "Student",
                  content,
                  rating: parseInt(ratingStr),
                  approved: false,
                  createdAt: new Date().toISOString()
                });
                alert("Thank you! Your review has been submitted for approval.");
                form.reset();
             } catch (err) {
               console.error(err);
               alert("Failed to submit review.");
             }
           }}
           className="space-y-4 max-w-2xl"
         >
           <div>
             <label className="block text-sm font-medium text-slate-400 mb-2">Rating</label>
             <select name="rating" required className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-400">
               <option value="5">5 - Excellent</option>
               <option value="4">4 - Very Good</option>
               <option value="3">3 - Good</option>
               <option value="2">2 - Fair</option>
               <option value="1">1 - Poor</option>
             </select>
           </div>
           <div>
             <label className="block text-sm font-medium text-slate-400 mb-2">Your Review</label>
             <textarea name="content" required rows={3} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-400" placeholder="Share your experience..." />
           </div>
           <button type="submit" className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold px-8 py-3 rounded-xl transition-colors">
             Submit Review
           </button>
         </form>
      </section>

    </div>
  );
};
