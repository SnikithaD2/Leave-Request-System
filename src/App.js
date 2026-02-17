import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
import StudentHome from "./pages/StudentHome";
import FacultyHome from "./pages/FacultyHome";
import RequestLeave from "./pages/RequestLeave";

import "./App.css";

/* ---------- Protected Route ---------- */
function ProtectedRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem("loggedUser"));

  if (!user) return <Navigate to="/auth" />;

  if (role && user.role !== role) return <Navigate to="/auth" />;

  return children;
}

function App() {
  return (
    <Router>
      <Routes>

        {/* Auth */}
        <Route path="/auth" element={<Auth />} />

        {/* Student dashboard */}
        <Route
          path="/home"
          element={
            <ProtectedRoute role="Student">
              <StudentHome />
            </ProtectedRoute>
          }
        />

        {/* Faculty dashboard */}
        <Route
          path="/faculty"
          element={
            <ProtectedRoute role="Teacher">
              <FacultyHome />
            </ProtectedRoute>
          }
        />

        {/* Leave request */}
        <Route
          path="/request"
          element={
            <ProtectedRoute role="Student">
              <RequestLeave />
            </ProtectedRoute>
          }
        />

        {/* Default route */}
        <Route path="*" element={<Navigate to="/auth" />} />

      </Routes>
    </Router>
  );
}

export default App;
