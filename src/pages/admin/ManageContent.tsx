import { useState, useEffect, useRef } from "react";
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, addDoc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL, deleteObject, type UploadTask } from "firebase/storage";
import { db, storage } from "../../lib/firebase";
import { uploadVideo, deriveThumbnail } from "../../lib/cloudinary";
import type { Video, Book } from "../../types";
import { FaVideo, FaBook, FaPlus, FaTrash, FaTimes, FaFilm, FaFilePdf } from "react-icons/fa";

export const ManageContent = () => {
  const [activeTab, setActiveTab] = useState<"videos" | "books">("videos");
  
  const [videos, setVideos] = useState<Video[]>([]);
  const [books, setBooks] = useState<Book[]>([]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // New Alert/Confirm States
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // We keep a ref to the abort function for Cloudinary
  const uploadAbortRef = useRef<(() => void) | null>(null);
  // We keep a ref to the firebase upload task
  const firebaseUploadTaskRef = useRef<UploadTask | null>(null);

  useEffect(() => {
    // Listen to videos
    const qVideos = query(collection(db, "videos"), orderBy("createdAt", "desc"));
    const unsubVideos = onSnapshot(qVideos, (snapshot) => {
      setVideos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Video));
    });

    // Listen to books
    const qBooks = query(collection(db, "books"), orderBy("createdAt", "desc"));
    const unsubBooks = onSnapshot(qBooks, (snapshot) => {
      setBooks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Book));
    });

    return () => {
      unsubVideos();
      unsubBooks();
    };
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    setUploadProgress(0);
    setIsUploading(false);
    setIsAddOpen(false);
    setUploadError(null);
    uploadAbortRef.current = null;
    firebaseUploadTaskRef.current = null;
    const fileInput = document.getElementById("file-upload") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const handleCloseModal = () => {
    if (isUploading) {
      if (activeTab === "videos" && uploadAbortRef.current) {
        uploadAbortRef.current();
      } else if (activeTab === "books" && firebaseUploadTaskRef.current) {
        firebaseUploadTaskRef.current.cancel();
      }
    }
    resetForm();
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);

    try {
      if (activeTab === "videos") {
        const { promise, abort } = uploadVideo(selectedFile, (percent) => {
          setUploadProgress(percent);
        });
        uploadAbortRef.current = abort;

        const { url, publicId } = await promise;

        await addDoc(collection(db, "videos"), {
          title,
          description,
          cloudinaryUrl: url,
          cloudinaryPublicId: publicId,
          createdAt: new Date().toISOString()
        });

      } else {
        const storagePath = `books/${Date.now()}_${selectedFile.name}`;
        const fileRef = ref(storage, storagePath);
        const uploadTask = uploadBytesResumable(fileRef, selectedFile);
        firebaseUploadTaskRef.current = uploadTask;

        await new Promise<void>((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            (snapshot) => {
              const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
              setUploadProgress(progress);
            },
            (error) => {
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              
              await addDoc(collection(db, "books"), {
                title,
                description,
                fileUrl: downloadURL,
                storagePath: storagePath,
                fileType: selectedFile.type,
                createdAt: new Date().toISOString()
              });
              resolve();
            }
          );
        });
      }
      resetForm();
    } catch (error: any) {
      if (error.message === "Upload aborted by user" || error.code === "storage/canceled") {
        console.log("Upload cancelled");
      } else {
        console.error("Upload failed:", error);
        setUploadError(error.message || "Upload failed. Check console for details.");
        setIsUploading(false);
      }
    }
  };

  const confirmDeleteVideo = async (video: Video) => {
    setDeleteError(null);
    try {
      if (import.meta.env.PROD) {
        // Vercel Serverless call
        const res = await fetch('/api/delete-cloudinary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publicId: video.cloudinaryPublicId }),
        });

        if (!res.ok) {
          throw new Error("Failed to delete video from Cloudinary.");
        }
      } else {
        console.warn("Local Dev: Skipping Cloudinary deletion. Video file will only be removed from Cloudinary in production.");
      }

      // Delete from Firestore
      await deleteDoc(doc(db, "videos", video.id));
      setDeletingId(null);
    } catch (error: any) {
      console.error("Failed to delete video:", error);
      setDeleteError(error.message || "Failed to delete video.");
      setDeletingId(null);
    }
  };

  const confirmDeleteBook = async (book: Book) => {
    setDeleteError(null);
    try {
      const fileRef = ref(storage, book.storagePath);
      await deleteObject(fileRef); // explicitly destroy Blob first
      await deleteDoc(doc(db, "books", book.id));
      setDeletingId(null);
    } catch (error: any) {
      console.error("Failed to delete book:", error);
      setDeleteError(error.message || "Failed to delete book.");
      setDeletingId(null);
    }
  };

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Manage Content</h1>
          <p className="text-slate-400">Upload and organize your educational materials here.</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 rounded-xl font-semibold transition-colors shadow-lg"
        >
          <FaPlus /> Add {activeTab === "videos" ? "Video" : "Book"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-slate-700/50 mb-8 pb-4">
        <button 
          onClick={() => setActiveTab("videos")}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "videos" 
              ? "bg-slate-800 text-white border border-slate-700 shadow-sm" 
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FaVideo className={activeTab === "videos" ? "text-blue-400" : ""} /> Videos
        </button>
        <button 
          onClick={() => setActiveTab("books")}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
            activeTab === "books" 
              ? "bg-slate-800 text-white border border-slate-700 shadow-sm" 
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FaBook className={activeTab === "books" ? "text-purple-400" : ""} /> Books
        </button>
      </div>

      {/* Deleted Error Banner */}
      {deleteError && (
        <div className="mb-6 bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-xl text-sm font-medium flex justify-between items-center">
          <span>{deleteError}</span>
          <button onClick={() => setDeleteError(null)} className="text-red-400 hover:text-red-300">
            <FaTimes />
          </button>
        </div>
      )}

      {/* Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {activeTab === "videos" ? (
          videos.length > 0 ? (
            videos.map(video => (
              <div key={video.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden shadow-sm group">
                <div className="relative aspect-video bg-slate-900 border-b border-slate-700">
                  <img 
                    src={deriveThumbnail(video.cloudinaryPublicId)} 
                    alt={video.title} 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                     <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 text-white/80">
                         <FaFilm className="text-xl" />
                     </div>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-white font-bold text-lg mb-1 truncate">{video.title}</h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">{video.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium bg-slate-900 py-1 px-2 rounded-md">
                      {new Date(video.createdAt).toLocaleDateString()}
                    </span>
                    {deletingId === video.id ? (
                      <div className="flex items-center gap-2 text-xs bg-slate-900 p-1 rounded-lg">
                        <span className="text-rose-400 font-semibold px-1">Are you sure?</span>
                        <button 
                          onClick={() => confirmDeleteVideo(video)}
                          className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                        >Delete</button>
                        <button 
                          onClick={() => setDeletingId(null)}
                          className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
                        >Cancel</button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setDeletingId(video.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete Video"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
             <div className="col-span-full py-20 flex flex-col items-center text-center text-slate-500">
               <FaVideo className="text-6xl text-slate-700 mb-4" />
               <p className="text-lg">No videos uploaded yet.</p>
             </div>
          )
        ) : (
          books.length > 0 ? (
            books.map(book => (
              <div key={book.id} className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center rounded-xl shrink-0">
                    <FaFilePdf className="text-2xl" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold text-lg mb-1 truncate">{book.title}</h3>
                    <p className="text-slate-400 text-sm line-clamp-2">{book.description}</p>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-700/50">
                  <span className="text-xs text-slate-500 font-medium bg-slate-900 py-1 px-2 rounded-md">
                    {new Date(book.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => window.open(book.fileUrl, '_blank')}
                      className="text-xs font-semibold text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-rose-400/30 transition-colors"
                    >
                      View
                    </button>
                    {deletingId === book.id ? (
                      <div className="flex items-center gap-2 text-xs bg-slate-900 p-1 rounded-lg">
                        <span className="text-rose-400 font-semibold px-1">Are you sure?</span>
                        <button 
                          onClick={() => confirmDeleteBook(book)}
                          className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                        >Delete</button>
                        <button 
                          onClick={() => setDeletingId(null)}
                          className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
                        >Cancel</button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setDeletingId(book.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="Delete Book"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 flex flex-col items-center text-center text-slate-500">
               <FaBook className="text-6xl text-slate-700 mb-4" />
               <p className="text-lg">No books uploaded yet.</p>
             </div>
          )
        )}
      </div>

      {/* Upload Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={handleCloseModal}></div>
          <div className="relative bg-slate-800 border border-slate-700 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-5 border-b border-slate-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Upload New {activeTab === "videos" ? "Video" : "Book"}
              </h2>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white">
                <FaTimes className="text-lg" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {uploadError && (
                <div className="mb-4 bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-xl text-sm font-medium">
                  {uploadError}
                </div>
              )}
              <form id="upload-form" onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    disabled={isUploading}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-rose-500 focus:outline-none disabled:opacity-50"
                    placeholder="Enter title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                  <textarea 
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    disabled={isUploading}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-rose-500 focus:outline-none min-h-[100px] disabled:opacity-50"
                    placeholder="Brief description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">File *</label>
                  <input 
                    id="file-upload"
                    type="file" 
                    required 
                    disabled={isUploading}
                    onChange={e => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                    accept={activeTab === "videos" ? "video/*" : ".pdf,.doc,.docx,.ppt,.pptx,.txt"}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-rose-500 file:text-white hover:file:bg-rose-600 focus:outline-none disabled:opacity-50 text-sm cursor-pointer"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    {activeTab === "videos" 
                      ? "Allowed formats: MP4, MOV, AVI, MKV. Max 500MB." 
                      : "Allowed formats: PDF, Word, PowerPoint."}
                  </p>
                </div>
              </form>
            </div>

            <div className="px-6 py-5 border-t border-slate-700 bg-slate-800/50">
              {isUploading ? (
                <div className="w-full">
                   <div className="flex justify-between text-xs font-semibold text-slate-400 mb-2">
                     <span>Uploading...</span>
                     <span>{uploadProgress}%</span>
                   </div>
                   <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden mb-4">
                     <div 
                       className="bg-rose-500 h-2 rounded-full transition-all duration-300" 
                       style={{ width: `${uploadProgress}%` }}
                     ></div>
                   </div>
                   <button 
                     type="button"
                     onClick={handleCloseModal}
                     className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-xl transition-colors"
                   >
                     Cancel Upload
                   </button>
                </div>
              ) : (
                <button 
                  type="submit" 
                  form="upload-form"
                  className="w-full py-3.5 bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white font-bold rounded-xl transition-colors shadow-md"
                >
                  Confirm Upload
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
