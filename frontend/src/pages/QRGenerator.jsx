import { useEffect, useState } from "react";
import apiClient from "../api/client";

const PURPOSES = [
  { value: "profile_link", label: "Profil havolasi" },
  { value: "post_link", label: "Post havolasi" },
  { value: "blog_link", label: "Blog havolasi" },
  { value: "custom", label: "Boshqa (maxsus URL)" },
];

export default function QRGenerator() {
  const [codes, setCodes] = useState([]);
  const [targetUrl, setTargetUrl] = useState("");
  const [purpose, setPurpose] = useState("custom");
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function loadCodes() {
    apiClient.get("/qrcodes/").then(({ data }) => setCodes(data.results ?? data));
  }

  useEffect(loadCodes, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post("/qrcodes/", { target_url: targetUrl, purpose, label });
      setTargetUrl("");
      setLabel("");
      loadCodes();
    } catch {
      setError("QR kod yaratishda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-8 max-w-2xl px-4">
      <h1 className="gradient-text mb-6 text-2xl font-extrabold">QR kod generatori</h1>
      <form onSubmit={handleSubmit} className="glass-card flex flex-col gap-3 p-6">
        <input
          className="input-field"
          placeholder="Maqsadli URL (https://...)"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          required
        />
        <select className="input-field" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
          {PURPOSES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <input
          className="input-field"
          placeholder="Yorliq (ixtiyoriy)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Yaratilmoqda..." : "QR kod yaratish"}
        </button>
      </form>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {codes.map((code) => (
          <div key={code.id} className="glass-card p-3 text-center">
            <img src={code.generated_image} alt={code.label || code.target_url} className="mx-auto w-full" />
            <p className="mt-2 truncate text-xs text-gray-600 dark:text-gray-400">{code.label || code.target_url}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
