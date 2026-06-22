import { useEffect, useState } from "react";
import apiClient from "../api/client";
import PostCard from "../components/PostCard";
import SearchBar from "../components/SearchBar";
import { useAuth } from "../context/AuthContext";

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchParams, setSearchParams] = useState({});
  const [showFollowing, setShowFollowing] = useState(false);

  const params = showFollowing ? { ...searchParams, following: "true" } : searchParams;

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/posts/", { params })
      .then(({ data }) => {
        setPosts(data.results ?? data);
        setNextUrl(data.next ?? null);
      })
      .finally(() => setLoading(false));
  }, [JSON.stringify(params)]);

  async function loadMore() {
    if (!nextUrl) return;
    setLoadingMore(true);
    try {
      const { data } = await apiClient.get(nextUrl);
      setPosts((prev) => [...prev, ...data.results]);
      setNextUrl(data.next ?? null);
    } finally {
      setLoadingMore(false);
    }
  }

  function handleDeletePost(postId) {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }

  return (
    <div className="mx-auto max-w-5xl p-4">
      {user && (
        <div className="mb-3 flex gap-2">
          <button
            onClick={() => setShowFollowing(false)}
            className={
              !showFollowing
                ? "rounded-lg bg-purple-600 px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            }
          >
            Hammasi
          </button>
          <button
            onClick={() => setShowFollowing(true)}
            className={
              showFollowing
                ? "rounded-lg bg-purple-600 px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            }
          >
            Kuzatilayotganlar
          </button>
        </div>
      )}

      <SearchBar onSearch={setSearchParams} placeholder="Caption bo'yicha qidirish..." />

      {loading && <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>}
      {!loading && !posts.length && <p className="text-gray-500 dark:text-gray-400">Hozircha postlar yo'q.</p>}

      <div className="columns-2 gap-4 sm:columns-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
        ))}
      </div>

      {nextUrl && (
        <div className="mt-4 text-center">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {loadingMore ? "Yuklanmoqda..." : "Ko'proq yuklash"}
          </button>
        </div>
      )}
    </div>
  );
}
