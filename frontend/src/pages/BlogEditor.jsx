import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import apiClient from "../api/client";

export default function BlogEditor() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const isEditMode = Boolean(slug);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  useEffect(() => {
    if (!isEditMode) return;
    apiClient.get(`/blog/${slug}/`).then(({ data }) => {
      setTitle(data.title);
      setBody(data.body);
      setHashtags(data.hashtags.map((t) => t.name).join(", "));
      setLoading(false);
    });
  }, [slug, isEditMode]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const payload = {
      title,
      body,
      hashtags_input: hashtags.split(/[\s,]+/).filter(Boolean),
    };
    try {
      const { data } = isEditMode
        ? await apiClient.patch(`/blog/${slug}/`, payload)
        : await apiClient.post("/blog/", payload);
      navigate(`/blog/${data.slug}`);
    } catch {
      setError("Blog postini saqlashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="p-6 text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>;

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">
        {isEditMode ? "Blog postini tahrirlash" : "Yangi blog post"}
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Sarlavha"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Matn"
          rows={10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <input
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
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
          {submitting ? "Saqlanmoqda..." : isEditMode ? "Saqlash" : "Nashr qilish"}
        </button>
      </form>
    </div>
  );
}
