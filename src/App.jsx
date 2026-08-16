import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AdminStudents from "./pages/AdminStudents";
import AdminStudentDetail from "./pages/AdminStudentDetail";
import AdminTeachers from "./pages/AdminTeachers";
import AdminTeacherDetail from "./pages/AdminTeacherDetail";
import AdminParents from "./pages/AdminParents";
import AdminCourses from "./pages/AdminCourses";
import AdminGroups from "./pages/AdminGroups";
import AdminAttendance from "./pages/AdminAttendance";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><AdminStudents /></ProtectedRoute>} />
        <Route path="/students/:id" element={<ProtectedRoute><AdminStudentDetail /></ProtectedRoute>} />
        <Route path="/teachers" element={<ProtectedRoute><AdminTeachers /></ProtectedRoute>} />
        <Route path="/teachers/:id" element={<ProtectedRoute><AdminTeacherDetail /></ProtectedRoute>} />
        <Route path="/parents" element={<ProtectedRoute><AdminParents /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><AdminCourses /></ProtectedRoute>} />
        <Route path="/groups" element={<ProtectedRoute><AdminGroups /></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute><AdminAttendance /></ProtectedRoute>} />
        <Route path="/attendance/groups/:groupId" element={<ProtectedRoute><AdminAttendance /></ProtectedRoute>} />
        <Route path="/attendance/groups/:groupId/lectures/:lectureId" element={<ProtectedRoute><AdminAttendance /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
