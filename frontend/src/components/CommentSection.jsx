import { useEffect, useState } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function CommentSection({ endpoint }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function loadComments() {
    setLoading(true);
    apiClient
      .get(endpoint)
      .then(({ data }) => setComments(data.results ?? data))
      .finally(() => setLoading(false));
  }

  useEffect(loadComments, [endpoint]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      await apiClient.post(endpoint, { body });
      setBody("");
      loadComments();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3 dark:border-gray-700">
      {loading && <p className="text-xs text-gray-400">Yuklanmoqda...</p>}
      {!loading && !comments.length && (
        <p className="text-xs text-gray-400">Hozircha izohlar yo'q.</p>
      )}
      <ul className="flex flex-col gap-2">
        {comments.map((comment) => (
          <li key={comment.id} className="text-sm">
            <span className="font-medium text-gray-800 dark:text-gray-200">@{comment.author.username}</span>{" "}
            <span className="text-gray-600 dark:text-gray-400">{comment.body}</span>
          </li>
        ))}
      </ul>

      {user && (
        <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
          <input
            className="flex-1 rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
            placeholder="Izoh qoldiring..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-purple-600 px-3 py-1 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          >
            Yuborish
          </button>
        </form>
      )}
    </div>
  );
}
