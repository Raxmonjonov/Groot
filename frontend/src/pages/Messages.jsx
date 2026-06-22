import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";

export default function Messages() {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/messages/threads/")
      .then(({ data }) => setThreads(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="gradient-text mb-4 text-2xl font-extrabold">Xabarlar</h1>

      {loading && <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>}
      {!loading && !threads.length && (
        <p className="text-gray-500 dark:text-gray-400">Hozircha xabarlar yo'q.</p>
      )}

      <ul className="flex flex-col gap-2">
        {threads.map((thread) => (
          <li key={thread.user.username}>
            <Link
              to={`/messages/${thread.user.username}`}
              className="glass-card flex items-center justify-between p-3 transition hover:border-violet-300 dark:hover:border-violet-500"
            >
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">@{thread.user.username}</p>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">{thread.last_message.body}</p>
              </div>
              {thread.unread_count > 0 && (
                <span className="rounded-full bg-gradient-to-r from-violet-500 to-blue-500 px-2 py-0.5 text-xs font-medium text-white">
                  {thread.unread_count}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
