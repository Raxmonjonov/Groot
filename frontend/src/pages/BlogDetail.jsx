import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../api/client";
import CommentSection from "../components/CommentSection";

export default function BlogDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get(`/blog/${slug}/`)
      .then(({ data }) => setPost(data))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <p className="p-6 text-gray-500">Yuklanmoqda...</p>;
  if (!post) return <p className="p-6 text-gray-500">Post topilmadi.</p>;

  return (
    <article className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
      <p className="mt-2 text-sm text-gray-500">@{post.author.username}</p>
      {post.cover_image && (
        <img src={post.cover_image} alt={post.title} className="mt-4 w-full rounded-xl" />
      )}
      <p className="mt-6 whitespace-pre-line text-gray-800">{post.body}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {post.hashtags.map((tag) => (
          <span key={tag.id} className="text-sm text-purple-600">
            #{tag.name}
          </span>
        ))}
      </div>
      <h2 className="mt-8 text-lg font-semibold text-gray-900">Izohlar</h2>
      <CommentSection endpoint={`/blog/${slug}/comments/`} />
    </article>
  );
}
