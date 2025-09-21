/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import client from "../api/client";
import NavBar from "../components/Navbar";
import type { Post, PostsListResponse } from "../types";
import { Link } from "react-router-dom";
import "../App.css";

const PostList: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    setLoading(true);
    try {
      const res = await client.get<PostsListResponse>("/posts");
      // API returns { data: Post[] }
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setPosts(list);
    } catch (err: any) {
      console.error("Failed to fetch posts", err);
      // Optionally handle 401 -> redirect to /login
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this post?")) return;
    setDeletingId(id);
    try {
      await client.delete(`/posts/${id}`);
      // optimistic local remove
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err?.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="app-container">
      <NavBar />
      <div className="card" style={{ marginTop: 12 }}>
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
                <th style={{ width: 60 }}>#</th>
                <th>Title</th>
                <th style={{ width: 140 }}>Category</th>
                <th style={{ width: 140 }}>Author</th>
                <th style={{ width: 80 }}>Active</th>
                <th style={{ width: 220 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>{post.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{post.title}</div>
                    <div className="muted small" style={{ marginTop: 6 }}>
                      {post.content
                        ? post.content.length > 140
                          ? `${post.content.slice(0, 140)}…`
                          : post.content
                        : ""}
                    </div>
                  </td>
                  <td>{post.category?.name ?? "-"}</td>
                  <td>{post.author?.name ?? "-"}</td>
                  <td>{post.is_active ?? "-"}</td>
                  <td>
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

export default PostList;
