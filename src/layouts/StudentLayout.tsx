import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";
import { FaBook, FaVideo, FaClipboardList, FaRobot, FaSignOutAlt, FaUser, FaCheckCircle, FaHome, FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";

export const StudentLayout = () => {
  const navigate = useNavigate();
  const { userData } = useAuth();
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
    <div className="flex h-screen w-full bg-gray-50 text-gray-900 font-sans overflow-hidden relative">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2 bg-white border border-gray-200 rounded-lg shadow-sm text-yellow-500"
      >
        <FaBars size={20} />
      </button>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col items-center py-8 shadow-sm transition-transform duration-300 transform
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="flex justify-between items-center w-full px-6 mb-12">
          <div className="text-2xl font-black text-yellow-500 uppercase tracking-widest flex items-center gap-2 text-center">
            <FaBook /> {userData?.fullName || userData?.name || "Marwan"}
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-gray-400 hover:text-gray-600"
          >
            <FaTimes size={20} />
          </button>
        </div>

        <nav className="flex-1 w-full px-4 space-y-2">
           <Link to="/" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaHome /> Home Page
           </Link>
           <Link to="/student" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaUser /> Dashboard
           </Link>
           <Link to="/student/videos" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaVideo /> Videos
           </Link>
           <Link to="/student/books" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaBook /> Books
           </Link>
           <Link to="/student/exams" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaClipboardList /> Exams
           </Link>
           <Link to="/student/results" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaCheckCircle /> Results
           </Link>
           <Link to="/student/chat" className="flex flex-row items-center gap-4 px-4 py-3 rounded-lg text-gray-600 hover:bg-yellow-50 hover:text-yellow-600 transition-colors">
             <FaRobot /> AI Chat
           </Link>
        </nav>

        <button
          onClick={handleLogout}
          className="mt-8 cursor-pointer flex items-center gap-3 px-6 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-semibold shadow-sm mx-4 w-[calc(100%-2rem)]"
        >
          <FaSignOutAlt /> Logout
        </button>
      </aside>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 min-w-0 overflow-y-auto w-full scroll-smooth pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
};
