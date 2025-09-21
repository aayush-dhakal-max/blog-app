/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import "../App.css";
import type { Post as PostType } from "../types";

const Home: React.FC = () => {
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function fetchPosts() {
    setLoading(true);
    try {
      // API returns { data: [...] } per your payload example
      const res = await client.get("/posts");
      const payload = res.data;
      const list = Array.isArray(payload?.data) ? payload.data : payload;
      setPosts(list);
    } catch (err: any) {
      console.error("Fetch posts error", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this post?")) return;
    setDeletingId(id);
    try {
      await client.delete(`/posts/${id}`);
      // remove locally (optimistic)
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err?.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="app-container">
      <div className="topbar">
        <a className="brand" href="/">
          React Blog
        </a>
        <div className="nav-actions">
          <Link to="/post/create" className="btn" style={{ textDecoration: "none" }}>
            New Post
          </Link>
          <Link to="/login" className="btn secondary" style={{ textDecoration: "none" }}>
            Login
          </Link>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>All posts</h3>
          <div className="muted small">Total: {posts.length}</div>
        </div>

        {loading ? (
          <div className="center" style={{ padding: 28 }}>
            Loading posts…
          </div>
        ) : posts.length === 0 ? (
          <div className="center" style={{ padding: 24 }}>
            No posts found.
          </div>
        ) : (
          <table className="table" aria-live="polite">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td style={{ width: 60 }}>{post.id}</td>
                  <td style={{ maxWidth: 300 }}>
                    <div style={{ fontWeight: 600 }}>{post.title}</div>
                    <div className="muted small" style={{ marginTop: 6 }}>
                      {post.content?.slice(0, 140)}
                      {post.content && post.content.length > 140 ? "…" : ""}
                    </div>
                  </td>
                  <td style={{ width: 120 }}>{post.category?.name ?? "-"}</td>
                  <td style={{ width: 140 }}>{post.author?.name ?? "-"}</td>
                  <td style={{ width: 80 }}>{post.is_active ?? "-"}</td>
                  <td style={{ width: 220 }}>
                    <div className="row-actions">
                      <Link
                        to={`/post/${post.id}`}
                        className="btn secondary"
                        style={{ textDecoration: "none" }}
                      >
                        View
                      </Link>
                      <Link
                        to={`/post/edit/${post.id}`}
                        className="btn warn"
                        style={{ textDecoration: "none" }}
                      >
                        Edit
                      </Link>
                      <button
                        className="btn danger"
                        onClick={() => handleDelete(post.id)}
                        disabled={deletingId === post.id}
                        style={{ border: "none" }}
                      >
                        {deletingId === post.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Home;
