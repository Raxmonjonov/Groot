import { useState } from "react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import CommentSection from "./CommentSection";

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const isRepost = Boolean(post.repost_of);
  const displayPost = post.repost_of ?? post;

  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isLiked, setIsLiked] = useState(post.is_liked);
  const [showComments, setShowComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(displayPost.caption);
  const [hashtags, setHashtags] = useState(displayPost.hashtags.map((t) => t.name).join(", "));
  const [savedCaption, setSavedCaption] = useState(displayPost.caption);
  const [savedHashtags, setSavedHashtags] = useState(displayPost.hashtags);
  const [saving, setSaving] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [reposting, setReposting] = useState(false);

  const isOwner = user && user.username === post.owner.username;

  async function toggleLike() {
    try {
      const { data } = await apiClient.post(`/posts/${post.id}/like/`);
      setIsLiked(data.liked);
      setLikeCount(data.like_count);
    } catch {
      // ignore — likely not authenticated
    }
  }

  async function handleSaveEdit() {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("caption", caption);
      hashtags
        .split(/[\s,]+/)
        .filter(Boolean)
        .forEach((tag) => formData.append("hashtags_input", tag));
      const { data } = await apiClient.patch(`/posts/${post.id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSavedCaption(data.caption);
      setSavedHashtags(data.hashtags);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Postni o'chirishni tasdiqlaysizmi?")) return;
    await apiClient.delete(`/posts/${post.id}/`);
    onDelete?.(post.id);
  }

  async function handleRepost() {
    setReposting(true);
    try {
      await apiClient.post(`/posts/${post.id}/repost/`);
      setReposted(true);
    } finally {
      setReposting(false);
    }
  }

  return (
    <div className="glass-card mb-4 break-inside-avoid overflow-hidden">
      {isRepost && (
        <p className="px-3 pt-2 text-xs text-gray-500 dark:text-gray-400">
          🔁 @{post.owner.username} reposted
        </p>
      )}
      {displayPost.media_type === "video" ? (
        <video src={displayPost.media_file} controls className="w-full" />
      ) : (
        <img src={displayPost.media_file} alt={savedCaption} className="w-full" />
      )}
      <div className="p-3">
        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea
              className="input-field text-sm"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={2}
            />
            <input
              className="input-field text-sm"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder="hashtaglar"
            />
            <div className="flex gap-2">
              <button onClick={handleSaveEdit} disabled={saving} className="btn-primary px-2 py-1 text-xs">
                Saqlash
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary px-2 py-1 text-xs">
                Bekor qilish
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-800 dark:text-gray-200">{savedCaption}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {savedHashtags.map((tag) => (
                <span key={tag.id} className="text-xs text-violet-600 dark:text-violet-400">
                  #{tag.name}
                </span>
              ))}
            </div>
          </>
        )}

        <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>@{displayPost.owner.username}</span>
          <div className="flex items-center gap-3">
            {isOwner && !isRepost && !editing && (
              <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-violet-600 dark:hover:text-violet-400">
                Tahrirlash
              </button>
            )}
            {isOwner && (
              <button onClick={handleDelete} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400">
                O'chirish
              </button>
            )}
            {!isRepost && (
              <button
                onClick={handleRepost}
                disabled={reposting || reposted}
                className={reposted ? "text-violet-600 dark:text-violet-400" : "text-gray-400 hover:text-violet-600 dark:hover:text-violet-400"}
              >
                🔁 {reposted ? "Repost qilindi" : "Repost"}
              </button>
            )}
            <button onClick={() => setShowComments((v) => !v)} className="text-gray-400 hover:text-violet-600 dark:hover:text-violet-400">
              Izohlar
            </button>
            <button onClick={toggleLike} className={isLiked ? "text-pink-500" : "text-gray-400"}>
              ♥ {likeCount}
            </button>
          </div>
        </div>
        {showComments && <CommentSection endpoint={`/posts/${post.id}/comments/`} />}
      </div>
    </div>
  );
}
