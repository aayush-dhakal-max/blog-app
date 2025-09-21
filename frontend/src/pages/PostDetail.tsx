// src/pages/PostDetail.tsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client from "../api/client";
import NavBar from "../components/Navbar";
import type { Post } from "../types";
import "../App.css";

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await client.get(`/posts/${id}`);
        const p: Post = res.data?.data ?? res.data;
        setPost(p);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        if (err?.response?.status === 404) {
          alert("Post not found");
        } else {
          console.error("Failed to load post", err);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <div className="app-container">
      <NavBar />
      <div className="card" style={{ marginTop: 12 }}>
        {loading ? (
          <div className="center" style={{ padding: 24 }}>
            Loading post…
          </div>
        ) : !post ? (
          <div className="center" style={{ padding: 24 }}>
            Not found. <Link to="/">Back to posts</Link>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h2 style={{ marginTop: 0 }}>{post.title}</h2>
                <div className="muted small" style={{ marginBottom: 12 }}>
                  Category: {post.category?.name ?? "-"} • Author: {post.author?.name ?? "-"} •{" "}
                  {post.created_at ? new Date(post.created_at).toLocaleString() : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to={`/post/edit/${post.id}`} className="btn warn" style={{ textDecoration: "none" }}>
                  Edit
                </Link>
                <Link to="/" className="btn secondary" style={{ textDecoration: "none" }}>
                  Back
                </Link>
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              <div dangerouslySetInnerHTML={{ __html: post.content ?? "" }} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PostDetail;
