import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiClient from "../api/client";
import PostCard from "../components/PostCard";

export default function Profile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [username]);

  if (loading) return <p className="p-6 text-gray-500">Yuklanmoqda...</p>;
  if (!profile) return <p className="p-6 text-gray-500">Foydalanuvchi topilmadi.</p>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        {profile.avatar && (
          <img src={profile.avatar} alt={profile.username} className="h-16 w-16 rounded-full object-cover" />
        )}
        <div>
          <h1 className="text-xl font-bold text-gray-900">@{profile.username}</h1>
          {profile.bio && <p className="text-sm text-gray-600">{profile.bio}</p>}
        </div>
      </div>

      {!posts.length && <p className="text-gray-500">Hozircha postlar yo'q.</p>}
      <div className="columns-2 gap-4 sm:columns-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
