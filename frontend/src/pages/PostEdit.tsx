/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import client from "../api/client";
import NavBar from "../components/Navbar";
import type { Category, Post } from "../types";
import "../App.css";

type ValidationErrors = Record<string, string[]>;

const PostEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [isActive, setIsActive] = useState<"Yes" | "No">("Yes");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [errors, setErrors] = useState<ValidationErrors | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const [catRes, postRes] = await Promise.all([client.get("/categories"), client.get(`/posts/${id}`)]);

        const cats: Category[] = catRes.data?.data ?? (Array.isArray(catRes.data) ? catRes.data : []);
        setCategories(cats);

        // API returns { data: { ...post... } }
        const p: Post = postRes.data?.data ?? postRes.data;
        if (!p) {
          throw new Error("Post not found");
        }

        setPost(p);
        console.log(post);

        setTitle(p.title ?? "");
        setContent(p.content ?? "");
        setCategoryId(p.category?.id ?? cats[0]?.id ?? "");
        setIsActive(p.is_active === "No" ? "No" : "Yes");
      } catch (err: any) {
        console.error("Failed to load", err);
        if (err?.response?.status === 404) {
          alert("Post not found");
          navigate("/");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors(null);
    setSaving(true);
    try {
      const payload: any = {
        title: title.trim(),
        content,
        is_active: isActive,
      };
      if (categoryId !== "") payload.category_id = categoryId;

      await client.put(`/posts/${id}`, payload);
      navigate("/");
    } catch (err: any) {
      if (err?.response?.status === 422) {
        setErrors(err.response.data?.errors ?? { form: ["Validation failed"] });
      } else {
        alert(err?.response?.data?.message || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="app-container">
        <NavBar />
        <div className="card" style={{ marginTop: 12 }}>
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <NavBar />
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Edit Post</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label className="small">Title</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={255}
            />
            {errors?.title && <div className="alert">{errors.title.join(" ")}</div>}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="small">Content</label>
            <textarea
              className="input"
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            {errors?.content && <div className="alert">{errors.content.join(" ")}</div>}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="small">Category</label>
            <select
              className="input"
              value={categoryId === "" ? "" : String(categoryId)}
              onChange={(e) => {
                const v = e.target.value;
                setCategoryId(v === "" ? "" : Number(v));
              }}
            >
              <option value="">-- Select category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors?.category_id && <div className="alert">{errors.category_id.join(" ")}</div>}
          </div>

          <div style={{ marginBottom: 12 }}>
            <label className="small">Is Active</label>
            <select
              className="input"
              value={isActive}
              onChange={(e) => setIsActive(e.target.value as "Yes" | "No")}
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            {errors?.is_active && <div className="alert">{errors.is_active.join(" ")}</div>}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => navigate("/")}
              style={{ border: "none" }}
            >
              Cancel
            </button>
          </div>

          {errors?.form && (
            <div className="alert" style={{ marginTop: 12 }}>
              {errors.form.join(" ")}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default PostEdit;
