import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../hooks/useAuth";
import type { Video } from "../../types";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaArrowLeft, FaDownload } from "react-icons/fa";

export const VideoPlayerPage = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSyncTimeRef = useRef<number>(0);
  const savedProgressRef = useRef<number>(0);
  const hasSeekedRef = useRef(false);

  // 1. Fetch Video Metadata
  useEffect(() => {
    if (!videoId) return;

    const fetchVideo = async () => {
      try {
        const docRef = doc(db, "videos", videoId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setVideo({ id: docSnap.id, ...docSnap.data() } as Video);
        }
      } catch (error) {
        console.error("Failed to load video:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  // 2. Fetch Watch History & Set Initial Time
  useEffect(() => {
    if (!user || !videoId || !videoRef.current) return;

    const fetchHistory = async () => {
      try {
        const historyRef = doc(db, "users", user.uid, "watchHistory", videoId);
        const historySnap = await getDoc(historyRef);
        
        if (historySnap.exists()) {
          const data = historySnap.data();
          if (data?.progress && typeof data.progress === "number") {
            savedProgressRef.current = data.progress;
            
            // Attempt direct seek if metadata is already loaded
            if (videoRef.current && videoRef.current.readyState >= 1) {
              videoRef.current.currentTime = data.progress;
              hasSeekedRef.current = true;
            }
          }
        }
      } catch (error) {
        console.error("Failed to load watch history:", error);
      }
    };

    fetchHistory();
  }, [user, videoId, video]);

  // 3. Sync Progress to Firestore
  const syncProgress = async (force = false) => {
    if (!user || !videoId || !videoRef.current) return;
    
    const currentTime = videoRef.current.currentTime;
    
    // Don't sync if we haven't played much since last sync, unless forced (e.g. paused)
    if (!force && Math.abs(currentTime - lastSyncTimeRef.current) < 5) return;

    lastSyncTimeRef.current = currentTime;

    try {
      const historyRef = doc(db, "users", user.uid, "watchHistory", videoId);
      await setDoc(historyRef, {
        progress: currentTime,
        watchedAt: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error("Failed to sync progress:", error);
    }
  };

  const handleTimeUpdate = () => {
    // Only attempt sync every 5 seconds or via force
    if (videoRef.current && videoRef.current.currentTime - lastSyncTimeRef.current >= 5) {
      syncProgress();
    }
  };

  if (loading) return <LoadingSpinner />;

  if (!video) {
    return (
      <div className="p-8 w-full min-h-full bg-slate-900 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-white mb-4">Video Not Found</h2>
        <button onClick={() => navigate("/student/videos")} className="text-rose-400 hover:underline">
          Return to Videos
        </button>
      </div>
    );
  }

  // Cloudinary explicitly supports "fl_attachment" to force download of regular video URLs
  const downloadUrl = video.cloudinaryUrl.replace('/upload/', '/upload/fl_attachment/');

  return (
    <div className="p-4 md:p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <button 
        onClick={() => navigate("/student/videos")}
        className="flex items-center gap-2 text-slate-400 hover:text-white font-medium mb-6 transition-colors"
      >
        <FaArrowLeft /> Back to Lessons
      </button>

      <div className="max-w-5xl mx-auto">
        <div className="bg-slate-800 border border-slate-700/50 rounded-2xl overflow-hidden shadow-2xl mb-6">
          {/* HTML5 Video Player */}
          <div className="relative aspect-video bg-black rounded-t-2xl overflow-hidden">
            <video
              ref={videoRef}
              src={video.cloudinaryUrl}
              controls
              controlsList="nodownload" // Hide native download to encourage our tracked button
              className="w-full h-full object-contain"
              onTimeUpdate={handleTimeUpdate}
              onPause={() => syncProgress(true)}
              onEnded={() => syncProgress(true)}
              onLoadedMetadata={() => {
                if (!hasSeekedRef.current && savedProgressRef.current > 0) {
                   videoRef.current!.currentTime = savedProgressRef.current;
                   hasSeekedRef.current = true;
                }
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>

          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight">
                  {video.title}
                </h1>
                <span className="text-sm text-slate-400 font-medium tracking-wide">
                  Published {new Date(video.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              <a 
                href={downloadUrl}
                download
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-5 py-3 rounded-xl font-semibold transition-colors shrink-0 whitespace-nowrap shadow-sm border border-slate-600/50"
              >
                <FaDownload /> Download Lesson
              </a>
            </div>

            <div className="w-full h-px bg-slate-700/50 my-6"></div>
            
            <h3 className="text-lg font-semibold text-white mb-3">About this lesson</h3>
            <p className="text-slate-300 leading-relaxed max-w-none text-base">
              {video.description || "No description provided."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
