import { FaFilePdf, FaDownload } from "react-icons/fa";
import type { Book } from "../types";

interface BookCardProps {
  book: Book;
}

export const BookCard = ({ book }: BookCardProps) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-sm flex flex-col group hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center rounded-xl shrink-0 group-hover:bg-purple-500/20 transition-colors">
          <FaFilePdf className="text-2xl" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-bold text-lg mb-1 truncate">{book.title}</h3>
          <p className="text-slate-400 text-sm line-clamp-2">{book.description}</p>
        </div>
      </div>
      
      <div className="mt-auto pt-5 border-t border-slate-700/50 flex items-center justify-between">
        <span className="text-xs text-slate-500 font-medium">
          Uploaded: {new Date(book.createdAt).toLocaleDateString()}
        </span>
        <button 
          onClick={() => window.open(book.fileUrl, '_blank')}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm"
        >
          <FaDownload /> Download / Read
        </button>
      </div>
    </div>
  );
};
