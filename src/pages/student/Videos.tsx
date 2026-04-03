import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { deriveThumbnail } from "../../lib/cloudinary";
import type { Video } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaPlayCircle, FaVideo } from "react-icons/fa";

export const Videos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qVideos = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(qVideos, (snapshot) => {
      setVideos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Video));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Video Lessons</h1>
        <p className="text-slate-400">Browse and watch all available educational videos.</p>
      </div>

      {videos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map((video) => (
            <Link 
              key={video.id} 
              to={`/student/videos/${video.id}`}
              className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
            >
              <div className="relative aspect-video bg-slate-900 border-b border-slate-700 overflow-hidden">
                <img 
                  src={deriveThumbnail(video.cloudinaryPublicId)} 
                  alt={video.title} 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 flex items-center justify-center p-4">
                   <div className="w-14 h-14 bg-rose-500/90 text-white shadow-lg rounded-full flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                       <FaPlayCircle className="text-3xl" />
                   </div>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 leading-tight group-hover:text-rose-400 transition-colors">
                  {video.title}
                </h3>
                <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
                  {video.description}
                </p>
                <div className="pt-4 border-t border-slate-700/50 mt-auto flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(video.createdAt).toLocaleDateString(undefined, {
                      month: "short", day: "numeric", year: "numeric"
                    })}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="w-full py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-800/30 rounded-3xl border border-slate-700/50">
          <FaVideo className="text-6xl text-slate-700 mb-4" />
          <h2 className="text-xl font-semibold text-slate-400 mb-2">No Videos Available</h2>
          <p>Lessons will appear here once they are published.</p>
        </div>
      )}
    </div>
  );
};
