import { useEffect, useState } from "react";
import apiClient from "../api/client";
import PostCard from "../components/PostCard";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get("/posts/")
      .then(({ data }) => setPosts(data.results ?? data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-6 text-gray-500">Yuklanmoqda...</p>;
  if (!posts.length) return <p className="p-6 text-gray-500">Hozircha postlar yo'q.</p>;

  return (
    <div className="mx-auto max-w-5xl columns-2 gap-4 p-4 sm:columns-3">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
