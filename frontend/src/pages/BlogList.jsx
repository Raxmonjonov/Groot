import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import SearchBar from "../components/SearchBar";
import { useAuth } from "../context/AuthContext";

export default function BlogList() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [params, setParams] = useState({});

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/blog/", { params })
      .then(({ data }) => {
        setPosts(data.results ?? data);
        setNextUrl(data.next ?? null);
      })
      .finally(() => setLoading(false));
  }, [params]);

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Blog</h1>
        {user && (
          <Link to="/blog/new" className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white">
            Yangi post
          </Link>
        )}
      </div>

      <SearchBar onSearch={setParams} placeholder="Sarlavha yoki matn bo'yicha qidirish..." />

      {loading && <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>}
      {!loading && !posts.length && <p className="text-gray-500 dark:text-gray-400">Hozircha blog postlari yo'q.</p>}

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 dark:border-gray-700 dark:hover:border-purple-500"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{post.title}</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">@{post.author.username}</p>
          </Link>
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
