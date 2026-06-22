import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";

export default function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError("Iltimos, fayl tanlang.");
      return;
    }
    setSubmitting(true);
    setError("");

    const formData = new FormData();
    formData.append("media_file", file);
    formData.append("media_type", file.type.startsWith("video") ? "video" : "image");
    formData.append("caption", caption);
    hashtags
      .split(/[\s,]+/)
      .filter(Boolean)
      .forEach((tag) => formData.append("hashtags_input", tag));

    try {
      await apiClient.post("/posts/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate("/");
    } catch {
      setError("Yuklashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Media yuklash</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setFile(e.target.files[0])}
          required
        />
        <textarea
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Tavsif (caption)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={3}
        />
        <input
          className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="hashtaglar (masalan: ijod, fashion)"
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-purple-600 px-3 py-2 font-medium text-white hover:bg-purple-700 disabled:opacity-50"
        >
          {submitting ? "Yuklanmoqda..." : "Yuklash"}
        </button>
      </form>
    </div>
  );
}
