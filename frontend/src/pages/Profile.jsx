import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import apiClient from "../api/client";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { username } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  function loadProfile() {
    setLoading(true);
    Promise.all([
      apiClient.get(`/auth/users/${username}/`),
      apiClient.get("/posts/", { params: { username } }),
    ])
      .then(([profileRes, postsRes]) => {
        setProfile(profileRes.data);
        setPosts(postsRes.data.results ?? postsRes.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(loadProfile, [username]);

  async function toggleFollow() {
    setFollowLoading(true);
    try {
      const { data } = await apiClient.post(`/auth/users/${username}/follow/`);
      setProfile((prev) => ({ ...prev, is_following: data.following, follower_count: data.follower_count }));
    } finally {
      setFollowLoading(false);
    }
  }

  function handleDeletePost(postId) {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }

  if (loading) return <p className="p-6 text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>;
  if (!profile) return <p className="p-6 text-gray-500 dark:text-gray-400">Foydalanuvchi topilmadi.</p>;

  const isOwnProfile = user && user.username === profile.username;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {profile.avatar && (
            <img
              src={profile.avatar}
              alt={profile.username}
              className="h-16 w-16 rounded-full border border-white/10 object-cover"
            />
          )}
          <div>
            <h1 className="gradient-text text-xl font-extrabold">@{profile.username}</h1>
            {profile.bio && <p className="text-sm text-gray-600 dark:text-gray-400">{profile.bio}</p>}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {profile.follower_count} kuzatuvchi · {profile.following_count} kuzatilmoqda
            </p>
          </div>
        </div>
        {isOwnProfile && (
          <Link to="/profile/edit" className="btn-secondary">
            Tahrirlash
          </Link>
        )}
        {!isOwnProfile && user && (
          <div className="flex gap-2">
            <button
              onClick={toggleFollow}
              disabled={followLoading}
              className={profile.is_following ? "btn-secondary" : "btn-primary"}
            >
              {profile.is_following ? "Kuzatishni bekor qilish" : "Kuzatish"}
            </button>
            <Link to={`/messages/${profile.username}`} className="btn-secondary">
              Xabar yuborish
            </Link>
          </div>
        )}
      </div>

      {!posts.length && <p className="text-gray-500 dark:text-gray-400">Hozircha postlar yo'q.</p>}
      <div className="columns-2 gap-4 sm:columns-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
        ))}
      </div>
    </div>
  );
}
