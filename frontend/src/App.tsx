import React, { type JSX } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
// import NavBar from "./components/Navbar";
import Login from "./pages/Login";
import PostList from "./pages/PostList";
import PostDetail from "./pages/PostDetail";
import PostCreate from "./pages/PostCreate";
import PostEdit from "./pages/PostEdit";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import "./App.css";

const NoAuthRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { token } = useAuth();
  if (token) return <Navigate to="/" replace />;
  return children;
};

const App: React.FC = () => {
  return (
    <div>
      {/* <NavBar /> */}

      {/* Main route outlet */}
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={
            <NoAuthRoute>
              <Login />
            </NoAuthRoute>
          }
        />

        {/* Protected routes - require token */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <PostList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/post/create"
          element={
            <ProtectedRoute>
              <PostCreate />
            </ProtectedRoute>
          }
        />

        <Route
          path="/post/edit/:id"
          element={
            <ProtectedRoute>
              <PostEdit />
            </ProtectedRoute>
          }
        />

        <Route
          path="/post/:id"
          element={
            <ProtectedRoute>
              <PostDetail />
            </ProtectedRoute>
          }
        />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
