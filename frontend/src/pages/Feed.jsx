import { useEffect, useState } from "react";
import apiClient from "../api/client";
import PostCard from "../components/PostCard";
import SearchBar from "../components/SearchBar";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [params, setParams] = useState({});

  useEffect(() => {
    setLoading(true);
    apiClient
      .get("/posts/", { params })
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
    <div className="mx-auto max-w-5xl p-4">
      <SearchBar onSearch={setParams} placeholder="Caption bo'yicha qidirish..." />

      {loading && <p className="text-gray-500">Yuklanmoqda...</p>}
      {!loading && !posts.length && <p className="text-gray-500">Hozircha postlar yo'q.</p>}

      <div className="columns-2 gap-4 sm:columns-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {nextUrl && (
        <div className="mt-4 text-center">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            {loadingMore ? "Yuklanmoqda..." : "Ko'proq yuklash"}
          </button>
        </div>
      )}
    </div>
  );
}
