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
      <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">Xabarlar</h1>

      {loading && <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>}
      {!loading && !threads.length && (
        <p className="text-gray-500 dark:text-gray-400">Hozircha xabarlar yo'q.</p>
      )}

      <ul className="flex flex-col gap-2">
        {threads.map((thread) => (
          <li key={thread.user.username}>
            <Link
              to={`/messages/${thread.user.username}`}
              className="flex items-center justify-between rounded-lg border border-gray-200 p-3 hover:border-purple-300 dark:border-gray-700 dark:hover:border-purple-500"
            >
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">@{thread.user.username}</p>
                <p className="truncate text-sm text-gray-500 dark:text-gray-400">{thread.last_message.body}</p>
              </div>
              {thread.unread_count > 0 && (
                <span className="rounded-full bg-purple-600 px-2 py-0.5 text-xs font-medium text-white">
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
