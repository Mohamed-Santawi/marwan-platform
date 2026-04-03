import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Login } from "./pages/Login";
import { StudentGuard } from "./guards/StudentGuard";
import { AdminGuard } from "./guards/AdminGuard";
import { StudentLayout } from "./layouts/StudentLayout";
import { AdminLayout } from "./layouts/AdminLayout";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { ManageContent } from "./pages/admin/ManageContent";
import { StudentDashboard } from "./pages/student/StudentDashboard";
import { Videos } from "./pages/student/Videos";
import { Books } from "./pages/student/Books";
import { VideoPlayerPage } from "./pages/student/VideoPlayerPage";
import { Exams } from "./pages/student/Exams";
import { TakeExamPage } from "./pages/student/TakeExamPage";
import { Results } from "./pages/student/Results";
import { AIAssistant } from "./pages/student/AIAssistant";
import { ManageExams } from "./pages/admin/ManageExams";
import { GradeExams } from "./pages/admin/GradeExams";
import { StudentsList } from "./pages/admin/StudentsList";
import { StudentDetails } from "./pages/admin/StudentDetails";
import { ResultDetails } from "./pages/student/ResultDetails";
import { PublicLayout } from "./layouts/PublicLayout";
import { Home } from "./pages/Home";
import { AboutUs } from "./pages/public/AboutUs";
import { Contact } from "./pages/public/Contact";
import { Achievements } from "./pages/public/Achievements";
import { TopStudents } from "./pages/public/TopStudents";
import { ManageGallery } from "./pages/admin/ManageGallery";
import { ManageTestimonials } from "./pages/admin/ManageTestimonials";
import { TestimonialsList } from "./pages/public/TestimonialsList";

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <AboutUs /> },
      { path: "contact", element: <Contact /> },
      { path: "achievements", element: <Achievements /> },
      { path: "top-students", element: <TopStudents /> },
      { path: "testimonials", element: <TestimonialsList /> },
    ]
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/student",
    element: <StudentGuard />,
    children: [
      {
        path: "",
        element: <StudentLayout />,
        children: [
          {
            index: true,
            element: <StudentDashboard />,
          },
          { path: "videos", element: <Videos /> },
          { path: "videos/:videoId", element: <VideoPlayerPage /> },
          { path: "books", element: <Books /> },
          { path: "exams", element: <Exams /> },
          { path: "exams/:examId", element: <TakeExamPage /> },
          { path: "results", element: <Results /> },
          { path: "results/:submissionId", element: <ResultDetails /> },
          { path: "chat", element: <AIAssistant /> }
        ],
      },
    ],
  },
  {
    path: "/admin",
    element: <AdminGuard />,
    children: [
      {
        path: "",
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <AdminDashboard />,
          },
          { path: "manage", element: <ManageContent /> },
          { path: "exams", element: <ManageExams /> },
          { path: "grade", element: <GradeExams /> },
          { path: "students", element: <StudentsList /> },
          { path: "students/:studentId", element: <StudentDetails /> },
          { path: "gallery", element: <ManageGallery /> },
          { path: "testimonials", element: <ManageTestimonials /> }
        ],
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
