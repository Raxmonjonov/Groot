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
        <h1 className="gradient-text text-2xl font-extrabold">Blog</h1>
        {user && (
          <Link to="/blog/new" className="btn-primary">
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
            className="glass-card block p-4 transition hover:border-violet-300 dark:hover:border-violet-500"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{post.title}</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">@{post.author.username}</p>
          </Link>
        ))}
      </div>

      {nextUrl && (
        <div className="mt-4 text-center">
          <button onClick={loadMore} disabled={loadingMore} className="btn-secondary">
            {loadingMore ? "Yuklanmoqda..." : "Ko'proq yuklash"}
          </button>
        </div>
      )}
    </div>
  );
}
