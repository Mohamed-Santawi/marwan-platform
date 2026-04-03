import { useState, useEffect } from "react";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { uploadVideo } from "../../lib/cloudinary"; // despite name, this handles any file via standard preset
import type { GalleryImage } from "../../types";
import { FaTrash, FaImage, FaUpload } from "react-icons/fa";
import { LoadingSpinner } from "../../components/LoadingSpinner";

export const ManageGallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const fetchGallery = async () => {
    try {
      const q = query(collection(db, "gallery"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setImages(snap.docs.map(d => ({ id: d.id, ...d.data() }) as GalleryImage));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    setUploading(true);
    try {
      // Re-use existing Cloudinary generic upload utility
      const uploadObj = uploadVideo(file, (p) => console.log(p));
      const cloudResult = await uploadObj.promise;
      
      await addDoc(collection(db, "gallery"), {
        title,
        cloudinaryUrl: cloudResult.url,
        cloudinaryPublicId: cloudResult.publicId,
        createdAt: new Date().toISOString()
      });

      setTitle("");
      setFile(null);
      fetchGallery();
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (img: GalleryImage) => {
    if (!window.confirm("Delete this image from the gallery?")) return;
    try {
      // 1. Delete from Cloudinary
      await fetch('/api/delete-cloudinary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicId: img.cloudinaryPublicId }),
      });
      // 2. Delete from Firestore
      await deleteDoc(doc(db, "gallery", img.id));
      setImages(prev => prev.filter(i => i.id !== img.id));
    } catch (error) {
       console.error(error);
       alert("Failed to delete image.");
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <FaImage className="text-yellow-400" /> Manage Gallery
      </h1>

      <form onSubmit={handleUpload} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl mb-12 flex flex-wrap gap-6 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-slate-400 mb-2">Image Title</label>
          <input 
            type="text" 
            required 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-yellow-400"
            placeholder="e.g. Science Fair 2026"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-slate-400 mb-2">Image File</label>
          <input 
            type="file" 
            accept="image/*" 
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-slate-400 file:mr-4 file:py-3 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-700 file:text-white hover:file:bg-slate-600"
          />
        </div>
        <button 
          disabled={uploading} 
          className="bg-yellow-400 hover:bg-yellow-300 disabled:opacity-50 text-slate-900 font-bold px-8 py-3 rounded-xl flex items-center gap-2"
        >
          {uploading ? "Uploading..." : <><FaUpload /> Upload Image</>}
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {images.map(img => (
          <div key={img.id} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden group">
            <div className="aspect-square relative flex items-center bg-slate-900">
              <img src={img.cloudinaryUrl} alt={img.title} className="max-h-full max-w-full object-contain mx-auto" />
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="font-medium text-white truncate pr-2">{img.title}</span>
              <button 
                onClick={() => handleDelete(img)}
                className="text-slate-500 hover:text-red-400 transition-colors"
                title="Delete Image"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && <p className="text-slate-400 col-span-full">No images in gallery yet.</p>}
      </div>
    </div>
  );
};
