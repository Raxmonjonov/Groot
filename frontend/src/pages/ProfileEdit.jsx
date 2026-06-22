import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfileEdit() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const formData = new FormData();
    formData.append("bio", bio);
    if (avatar) formData.append("avatar", avatar);

    try {
      await updateUser(formData);
      navigate(`/profile/${user.username}`);
    } catch {
      setError("Profilni yangilashda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-md px-4">
      <h1 className="gradient-text mb-6 text-2xl font-extrabold">Profilni tahrirlash</h1>
      <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-3 p-6">
        <label className="text-sm text-gray-600 dark:text-gray-400">
          Avatar
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatar(e.target.files[0])}
            className="mt-1 block text-sm"
          />
        </label>
        <textarea
          className="input-field"
          placeholder="Bio"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
        {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Saqlanmoqda..." : "Saqlash"}
        </button>
      </form>
    </div>
  );
}
