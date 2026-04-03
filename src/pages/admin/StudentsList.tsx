import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaSearch, FaChevronRight } from "react-icons/fa";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import type { AppUser } from "../../types";

export const StudentsList = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const q = query(
                    collection(db, "users"),
                    where("role", "==", "student")
                );
                const querySnapshot = await getDocs(q);
                const studentData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                } as AppUser));

                // Client-side sorting alphabetical by name
                studentData.sort((a, b) => a.name.localeCompare(b.name));

                setStudents(studentData);
            } catch (error) {
                console.error("Error fetching students:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStudents();
    }, []);

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-8 pb-24 w-full min-h-full bg-slate-900 overflow-y-auto">
            <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Active Students</h1>
                    <p className="text-slate-400">View and manage all registered students on the platform.</p>
                </div>
                
                <div className="relative group max-w-md w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-yellow-400 transition-colors">
                        <FaSearch className="text-sm" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search students by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all shadow-sm"
                    />
                </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-3xl shadow-xl overflow-hidden backdrop-blur-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-0">
                        <thead>
                            <tr className="bg-slate-900/50 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">
                                <th className="p-5 pl-8 border-b border-slate-700">Student Name</th>
                                <th className="p-5 border-b border-slate-700">Grade</th>
                                <th className="p-5 border-b border-slate-700">Course</th>
                                <th className="p-5 border-b border-slate-700">Parent Mobile</th>
                                <th className="p-5 border-b border-slate-700">Email Address</th>
                                <th className="p-5 pr-8 border-b border-slate-700 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700/50">
                            {filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <tr 
                                        key={student.id} 
                                        onClick={() => navigate(`/admin/students/${student.id}`)}
                                        className="hover:bg-slate-700/30 transition-all cursor-pointer group"
                                    >
                                        <td className="p-5 pl-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-yellow-400/10 flex items-center justify-center text-yellow-400 border border-yellow-400/20 group-hover:scale-110 transition-transform">
                                                    <FaUserGraduate />
                                                </div>
                                                <span className="font-bold text-white group-hover:text-yellow-400 transition-colors">{student.fullName || student.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-5 text-slate-300 font-medium">
                                            <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-400/20 text-xs font-bold">
                                                {student.grade || "N/A"}
                                            </span>
                                        </td>
                                        <td className="p-5 text-slate-300 font-medium">
                                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-400/20 text-xs font-bold">
                                                {student.course || "N/A"}
                                            </span>
                                        </td>
                                        <td className="p-5 text-slate-300 font-medium whitespace-nowrap">{student.parentMobile || "N/A"}</td>
                                        <td className="p-5 text-slate-400 text-sm">{student.email}</td>
                                        <td className="p-5 pr-8 text-right">
                                            <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-yellow-400 hover:text-slate-900 text-white rounded-lg transition-all font-bold text-xs uppercase tracking-wider shadow-sm">
                                                View Records <FaChevronRight className="text-[10px]" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="p-20 text-center text-slate-500">
                                        <div className="flex flex-col items-center">
                                            <FaUserGraduate className="text-5xl mb-4 opacity-20" />
                                            <p className="text-xl font-semibold opacity-60">No students found matching your criteria</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                <div className="bg-slate-900/30 p-4 border-t border-slate-700 text-center">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Showing {filteredStudents.length} Students</p>
                </div>
            </div>
        </div>
    );
};
