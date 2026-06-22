import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function MessageThread() {
  const { username } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  function loadMessages() {
    apiClient
      .get(`/messages/with/${username}/`)
      .then(({ data }) => setMessages(data))
      .finally(() => setLoading(false));
  }

  useEffect(loadMessages, [username]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await apiClient.post(`/messages/with/${username}/`, { body });
      setBody("");
      loadMessages();
    } finally {
      setSending(false);
    }
  }

  if (loading) return <p className="p-6 text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>;

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] max-w-2xl flex-col px-4 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">@{username}</h1>

      <div className="flex-1 overflow-y-auto">
        {!messages.length && <p className="text-gray-500 dark:text-gray-400">Hozircha xabar yo'q.</p>}
        <ul className="flex flex-col gap-2">
          {messages.map((m) => {
            const isMine = m.sender.username === user.username;
            return (
              <li key={m.id} className={isMine ? "flex justify-end" : "flex justify-start"}>
                <span
                  className={
                    isMine
                      ? "max-w-xs rounded-lg bg-purple-600 px-3 py-2 text-sm text-white"
                      : "max-w-xs rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }
                >
                  {m.body}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          placeholder="Xabar yozing..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
        >
          Yuborish
        </button>
      </form>
    </div>
  );
}
