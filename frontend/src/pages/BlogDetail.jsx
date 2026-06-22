import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import apiClient from "../api/client";
import CommentSection from "../components/CommentSection";
import { useAuth } from "../context/AuthContext";

export default function BlogDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get(`/blog/${slug}/`)
      .then(({ data }) => setPost(data))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleDelete() {
    if (!window.confirm("Blog postini o'chirishni tasdiqlaysizmi?")) return;
    await apiClient.delete(`/blog/${slug}/`);
    navigate("/blog");
  }

  if (loading) return <p className="p-6 text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>;
  if (!post) return <p className="p-6 text-gray-500 dark:text-gray-400">Post topilmadi.</p>;

  const isOwner = user && user.username === post.author.username;

  return (
    <article className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-start justify-between">
        <h1 className="gradient-text text-3xl font-extrabold">{post.title}</h1>
        {isOwner && (
          <div className="flex shrink-0 gap-2 text-sm">
            <Link to={`/blog/${slug}/edit`} className="text-violet-600 hover:underline dark:text-violet-400">
              Tahrirlash
            </Link>
            <button onClick={handleDelete} className="text-red-500 hover:underline dark:text-red-400">
              O'chirish
            </button>
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">@{post.author.username}</p>
      {post.cover_image && (
        <img src={post.cover_image} alt={post.title} className="mt-4 w-full rounded-xl" />
      )}
      <p className="mt-6 whitespace-pre-line text-gray-800 dark:text-gray-200">{post.body}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {post.hashtags.map((tag) => (
          <span key={tag.id} className="text-sm text-violet-600 dark:text-violet-400">
            #{tag.name}
          </span>
        ))}
      </div>
      <h2 className="mt-8 text-lg font-semibold text-gray-900 dark:text-gray-100">Izohlar</h2>
      <CommentSection endpoint={`/blog/${slug}/comments/`} />
    </article>
  );
}
