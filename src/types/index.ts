export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "student";
  fullName: string;
  grade: string;
  parentMobile: string;
  course: string;
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  cloudinaryUrl: string;
  cloudinaryPublicId: string;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  storagePath: string;
  fileType: string;
  createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  type: "text" | "multiple_choice";
  options?: string[];
}

export interface AnswerKey {
  [questionId: string]: string;
}

export interface Exam {
  id: string;
  title: string;
  questions: Question[];
  createdAt: string;
}

export interface Submission {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  answers: Record<string, string>;
  score: number | null;
  graded: boolean;
  feedback: Record<string, string>;
  questionScores?: Record<string, number>;
  submittedAt: string;
}

export interface ChatSession {
  userId: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Testimonial {
  id: string;
  studentId: string;
  studentName: string;
  content: string;
  rating: number;
  approved: boolean;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  cloudinaryUrl: string;
  cloudinaryPublicId: string;
  createdAt: string;
}
