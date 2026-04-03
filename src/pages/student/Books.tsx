import { useEffect, useState } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import type { Book } from "../../types";
import { BookCard } from "../../components/BookCard";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { FaLayerGroup } from "react-icons/fa";

export const Books = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qBooks = query(collection(db, "books"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(qBooks, (snapshot) => {
      setBooks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Book));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">My Library</h1>
        <p className="text-slate-400">Access and download your educational books and materials.</p>
      </div>

      {books.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className="w-full py-20 flex flex-col items-center justify-center text-slate-500 bg-slate-800/30 rounded-3xl border border-slate-700/50">
          <FaLayerGroup className="text-6xl text-slate-700 mb-4" />
          <h2 className="text-xl font-semibold text-slate-400 mb-2">Library Empty</h2>
          <p>No books have been published yet. Check back later!</p>
        </div>
      )}
    </div>
  );
};
