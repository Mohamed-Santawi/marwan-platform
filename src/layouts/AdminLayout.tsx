import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";
import { FaGraduationCap, FaSignOutAlt, FaChartPie, FaFolderPlus, FaPen, FaClipboardList, FaImage, FaCommentDots, FaHome, FaBars, FaTimes } from "react-icons/fa";

export const AdminLayout = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
 
  useEffect(() => {
    setIsSidebarOpen(false); // Close on navigation
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <div className="flex h-screen w-full bg-slate-900 text-slate-100 font-sans overflow-hidden relative">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden fixed top-4 right-4 z-40 p-2 bg-slate-800 border border-slate-700 rounded-lg shadow-lg text-rose-500"
      >
        <FaBars size={20} />
      </button>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative inset-y-0 left-0 z-50 w-64 bg-slate-800 border-r border-slate-700 flex flex-col items-center py-8 shadow-xl transition-transform duration-300 transform
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="flex justify-between items-center w-full px-6 mb-12">
          <div className="text-2xl font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
            <FaGraduationCap /> Admin
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-slate-500 hover:text-slate-300 transition-colors"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <nav className="flex-1 w-full px-4 space-y-2">
            <Link to="/" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
              <FaHome /> Home Page
            </Link>
            <Link to="/admin" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaChartPie /> Dashboard
           </Link>
           <Link to="/admin/manage" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaFolderPlus /> Manage Content
           </Link>
           <Link to="/admin/exams" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaPen /> Exam Builder
           </Link>
           <Link to="/admin/grade" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaClipboardList /> Grading
           </Link>
           <Link to="/admin/students" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaGraduationCap /> Students
           </Link>
           <Link to="/admin/gallery" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaImage /> Gallery
           </Link>
           <Link to="/admin/testimonials" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors">
             <FaCommentDots /> Testimonials
           </Link>
        </nav>

        <button
          onClick={handleLogout}
          className="mt-8 cursor-pointer flex items-center gap-3 px-6 py-3 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20 transition-colors font-semibold shadow-sm mx-4 w-[calc(100%-2rem)]"
        >
          <FaSignOutAlt /> Sign Out
        </button>
      </aside>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 min-w-0 overflow-y-auto w-full scroll-smooth pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
};
