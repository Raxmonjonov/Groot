import { useState } from "react";
import apiClient from "../api/client";

export default function PostCard({ post }) {
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isLiked, setIsLiked] = useState(post.is_liked);

  async function toggleLike() {
    try {
      const { data } = await apiClient.post(`/posts/${post.id}/like/`);
      setIsLiked(data.liked);
      setLikeCount(data.like_count);
    } catch {
      // ignore — likely not authenticated
    }
  }

  return (
    <div className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {post.media_type === "video" ? (
        <video src={post.media_file} controls className="w-full" />
      ) : (
        <img src={post.media_file} alt={post.caption} className="w-full" />
      )}
      <div className="p-3">
        <p className="text-sm text-gray-800">{post.caption}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {post.hashtags.map((tag) => (
            <span key={tag.id} className="text-xs text-purple-600">
              #{tag.name}
            </span>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>@{post.owner.username}</span>
          <button onClick={toggleLike} className={isLiked ? "text-pink-600" : "text-gray-400"}>
            ♥ {likeCount}
          </button>
        </div>
      </div>
    </div>
  );
}
