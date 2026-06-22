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
        className="input-field min-w-[160px] flex-1 text-sm"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <input
        className="input-field w-40 text-sm"
        placeholder="#hashtag"
        value={hashtag}
        onChange={(e) => setHashtag(e.target.value)}
      />
      <button type="submit" className="btn-primary">
        Qidirish
      </button>
    </form>
  );
}
