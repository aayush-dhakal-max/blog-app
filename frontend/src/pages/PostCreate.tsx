/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import NavBar from "../components/Navbar";
import type { Category } from "../types";
import "../App.css";

type ValidationErrors = Record<string, string[]>;

const PostCreate: React.FC = () => {
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [isActive, setIsActive] = useState<"Yes" | "No">("Yes");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<ValidationErrors | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await client.get("/categories");
      // API returns { data: Category[] }
      const cats: Category[] = res.data?.data ?? (Array.isArray(res.data) ? res.data : []);
      setCategories(cats);
      if (cats.length > 0) {
        setCategoryId(cats[0].id);
      } else {
        setCategoryId("");
      }
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors(null);
    setLoading(true);
    try {
      const payload: any = {
        title: title.trim(),
        content,
        is_active: isActive,
      };
      // include category_id only when selected
      if (categoryId !== "") payload.category_id = categoryId;

      await client.post("/posts", payload);
      // success -> redirect to list
      navigate("/");
    } catch (err: any) {
      if (err?.response?.status === 422) {
        setErrors(err.response.data?.errors ?? { form: ["Validation failed"] });
      } else {
        alert(err?.response?.data?.message || "Create failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-container">
      <NavBar />
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Create Post</h3>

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
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create"}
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

export default PostCreate;
