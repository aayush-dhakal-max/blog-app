/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createPost, updatePost, getPost, getCategories } from "../services/api.ts";
import { Form, Button, Alert, Spinner } from "react-bootstrap";

interface Props {
  mode: "create" | "edit";
}

interface Category {
  id: number;
  name: string;
  content?: string;
}

const PostForm: React.FC<Props> = ({ mode }) => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [isActive, setIsActive] = useState<"Yes" | "No">("Yes");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string[] }>({});

  useEffect(() => {
    fetchCategories();
    if (mode === "edit" && id) {
      fetchPost();
    }
  }, [mode, id]);

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch {
      setError("Failed to load categories");
    }
  };

  const fetchPost = async () => {
    try {
      const data = await getPost(Number(id));
      setTitle(data.title);
      setContent(data.content);
      setCategoryId(data.category.id);
      setIsActive(data.is_active);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load post");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidationErrors({});
    setLoading(true);
    const data = { title, content, category_id: Number(categoryId), is_active: isActive };

    try {
      if (mode === "create") {
        await createPost(data);
      } else if (id) {
        await updatePost(Number(id), data);
      }
      navigate("/");
    } catch (err: any) {
      if (err.response?.status === 422) {
        setValidationErrors(err.response.data.errors);
      } else if (err.response?.status === 403) {
        setError("Permission denied");
      } else {
        setError(err.response?.data?.message || "Operation failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1>{mode === "create" ? "Create" : "Edit"} Post</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Title</Form.Label>
          <Form.Control
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            isInvalid={!!validationErrors.title}
          />
          {validationErrors.title && (
            <Form.Control.Feedback type="invalid">{validationErrors.title[0]}</Form.Control.Feedback>
          )}
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Content</Form.Label>
          <Form.Control
            as="textarea"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            isInvalid={!!validationErrors.content}
          />
          {validationErrors.content && (
            <Form.Control.Feedback type="invalid">{validationErrors.content[0]}</Form.Control.Feedback>
          )}
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Category</Form.Label>
          <Form.Select
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            isInvalid={!!validationErrors.category_id}
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Form.Select>
          {validationErrors.category_id && (
            <Form.Control.Feedback type="invalid">{validationErrors.category_id[0]}</Form.Control.Feedback>
          )}
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Active</Form.Label>
          <Form.Select
            value={isActive}
            onChange={(e) => setIsActive(e.target.value as "Yes" | "No")}
            isInvalid={!!validationErrors.is_active}
          >
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </Form.Select>
          {validationErrors.is_active && (
            <Form.Control.Feedback type="invalid">{validationErrors.is_active[0]}</Form.Control.Feedback>
          )}
        </Form.Group>
        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : "Save"}
        </Button>
      </Form>
    </>
  );
};

export default PostForm;
