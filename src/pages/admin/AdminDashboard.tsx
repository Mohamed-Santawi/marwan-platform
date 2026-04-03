import { useEffect, useState } from "react";
import { collection, query, where, getCountFromServer, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { FaUserGraduate, FaVideo, FaBook } from "react-icons/fa";
import { LoadingSpinner } from "../../components/LoadingSpinner";

interface Student {
  id: string;
  name: string;
  email: string;
  role?: string;
  createdAt: string;
}

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    videos: 0,
    books: 0,
  });
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const usersRef = collection(db, "users");

        // 1. Fetch stats concurrently
        const studentsQuery = query(usersRef, where("role", "==", "student"));
        const videosQuery = collection(db, "videos");
        const booksQuery = collection(db, "books");

        const [studentsSnap, videosSnap, booksSnap] = await Promise.all([
          getCountFromServer(studentsQuery),
          getCountFromServer(videosQuery),
          getCountFromServer(booksQuery)
        ]);

        setStats({
          students: studentsSnap.data().count,
          videos: videosSnap.data().count,
          books: booksSnap.data().count,
        });

        // 2. Fetch recent students
        // To avoid composite indices, we pull the 20 most recent users, then filter locally for students.
        const recentUsersQuery = query(usersRef, orderBy("createdAt", "desc"), limit(20));
        const recentUsersSnap = await getDocs(recentUsersQuery);

        const students = recentUsersSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Student))
          .filter(user => user.role === "student")
          .slice(0, 5) // restrict to 5 for UI display
          .map(student => ({
            id: student.id,
            name: student.name,
            email: student.email,
            createdAt: student.createdAt,
          }));

        setRecentStudents(students);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Platform Overview</h1>
        <p className="text-slate-400">Welcome to your admin dashboard. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium tracking-wide text-sm">TOTAL STUDENTS</h3>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <FaUserGraduate className="text-lg" />
            </div>
          </div>
          <p className="text-4xl font-bold text-white">{stats.students}</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium tracking-wide text-sm">UPLOADED VIDEOS</h3>
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
              <FaVideo className="text-lg" />
            </div>
          </div>
          <p className="text-4xl font-bold text-white">{stats.videos}</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-400 font-medium tracking-wide text-sm">AVAILABLE BOOKS</h3>
            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
              <FaBook className="text-lg" />
            </div>
          </div>
          <p className="text-4xl font-bold text-white">{stats.books}</p>
        </div>
      </div>

      {/* Recent Students Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">Recently Registered Students</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-700 text-sm font-medium text-slate-400 uppercase tracking-widest">
                <th className="p-4 pl-6 font-semibold">Name</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 pr-6 font-semibold">Joined At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50 text-slate-300">
              {recentStudents.length > 0 ? (
                recentStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-700/20 transition-colors cursor-pointer">
                    <td className="p-4 pl-6 font-medium text-white">{student.name}</td>
                    <td className="p-4">{student.email}</td>
                    <td className="p-4 pr-6">
                      {new Date(student.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-slate-500 italic">
                    No students have registered recently.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
