import { useState } from "react";

export default function SearchBar({ onSearch, placeholder = "Qidirish..." }) {
  const [search, setSearch] = useState("");
  const [hashtag, setHashtag] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch({ search: search.trim(), hashtag: hashtag.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
      <input
        className="flex-1 min-w-[160px] rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <input
        className="w-40 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
        placeholder="#hashtag"
        value={hashtag}
        onChange={(e) => setHashtag(e.target.value)}
      />
      <button
        type="submit"
        className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
      >
        Qidirish
      </button>
    </form>
  );
}
