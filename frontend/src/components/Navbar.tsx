import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const NavBar: React.FC = () => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      // logout handles clearing state; ignore errors
      console.warn("logout error", err);
    }
    navigate("/login");
  }

  return (
    <div className="topbar">
      <a
        className="brand"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          navigate("/");
        }}
      >
        React Blog
      </a>
      <div className="nav-actions">
        <Link to="/" className="btn secondary" style={{ textDecoration: "none" }}>
          Posts
        </Link>
        {token && (
          <>
            <Link to="/post/create" className="btn" style={{ textDecoration: "none" }}>
              New Post
            </Link>
            <button className="btn secondary" onClick={() => navigate("/login")} style={{ border: "none" }}>
              {user?.name ?? "Profile"}
            </button>
            <button className="btn danger" onClick={handleLogout} style={{ border: "none" }}>
              Logout
            </button>
          </>
        )}
        {!token && (
          <Link to="/login" className="btn" style={{ textDecoration: "none" }}>
            Login
          </Link>
        )}
      </div>
    </div>
  );
};

export default NavBar;
