import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function BlogList() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/blog/")
      .then(({ data }) => setPosts(data.results ?? data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Blog</h1>
        {user && (
          <Link to="/blog/new" className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white">
            Yangi post
          </Link>
        )}
      </div>

      {loading && <p className="text-gray-500">Yuklanmoqda...</p>}
      {!loading && !posts.length && <p className="text-gray-500">Hozircha blog postlari yo'q.</p>}

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="rounded-xl border border-gray-200 p-4 hover:border-purple-300"
          >
            <h2 className="text-lg font-semibold text-gray-900">{post.title}</h2>
            <p className="mt-1 text-sm text-gray-500">@{post.author.username}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
