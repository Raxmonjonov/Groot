import { useEffect, useState } from "react";
import apiClient from "../api/client";

const VERB_TEXT = {
  like: "postingizni yoqtirdi",
  comment: "postingizga izoh qoldirdi",
  follow: "sizni kuzatishni boshladi",
  repost: "postingizni repost qildi",
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadNotifications() {
    setLoading(true);
    apiClient
      .get("/notifications/")
      .then(({ data }) => setNotifications(data.results ?? data))
      .finally(() => setLoading(false));
  }

  useEffect(loadNotifications, []);

  async function markRead(id) {
    await apiClient.post(`/notifications/${id}/mark_read/`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  }

  async function markAllRead() {
    await apiClient.post("/notifications/mark_all_read/");
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Bildirishnomalar</h1>
        {notifications.some((n) => !n.is_read) && (
          <button onClick={markAllRead} className="text-sm text-purple-600 hover:underline dark:text-purple-400">
            Barchasini o'qilgan deb belgilash
          </button>
        )}
      </div>

      {loading && <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>}
      {!loading && !notifications.length && <p className="text-gray-500 dark:text-gray-400">Hozircha bildirishnomalar yo'q.</p>}

      <ul className="flex flex-col gap-2">
        {notifications.map((n) => (
          <li
            key={n.id}
            onClick={() => !n.is_read && markRead(n.id)}
            className={
              n.is_read
                ? "cursor-default rounded-lg border border-gray-200 p-3 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400"
                : "cursor-pointer rounded-lg border border-purple-300 bg-purple-50 p-3 text-sm text-gray-800 dark:border-purple-700 dark:bg-purple-950 dark:text-gray-200"
            }
          >
            <span className="font-medium">@{n.actor.username}</span> {VERB_TEXT[n.verb] ?? n.verb}
          </li>
        ))}
      </ul>
    </div>
  );
}
