import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";

export default function BlogEditor() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const { data } = await apiClient.post("/blog/", {
        title,
        body,
        hashtags_input: hashtags.split(/[\s,]+/).filter(Boolean),
      });
      navigate(`/blog/${data.slug}`);
    } catch {
      setError("Blog postini saqlashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Yangi blog post</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          className="rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Sarlavha"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="rounded-lg border border-gray-300 px-3 py-2"
          placeholder="Matn"
          rows={10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <input
          className="rounded-lg border border-gray-300 px-3 py-2"
          placeholder="hashtaglar (masalan: ijod, sayohat)"
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-purple-600 px-3 py-2 font-medium text-white hover:bg-purple-700 disabled:opacity-50"
        >
          {submitting ? "Saqlanmoqda..." : "Nashr qilish"}
        </button>
      </form>
    </div>
  );
}
