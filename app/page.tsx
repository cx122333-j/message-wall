"use client";
import { useEffect, useState } from "react";
type Msg = { id: string; content: string; nickname: string | null; createdAt: string };
export default function Home() {
  const [items, setItems] = useState<Msg[]>([]);
  const [content, setContent] = useState("");
  const [nickname, setNickname] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [key, setKey] = useState("");
  const [showUnlock, setShowUnlock] = useState(false);

  async function load() {
    const r = await fetch("/api/messages");
    const d = await r.json();
    setItems(d.items ?? []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const r = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content, nickname }) });
    if (r.ok) { setContent(""); setNickname(""); load(); }
    else alert("发送失败，可能太频繁");
  }
  async function unlock() {
    const r = await fetch("/api/admin/unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
    if (r.ok) { setIsAdmin(true); setShowUnlock(false); setKey(""); }
    else alert("密钥不对");
  }
  async function del(id: string) {
    if (!confirm("删除这条？")) return;
    const r = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (r.ok) load(); else alert("删除失败");
  }

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 24, background: "#e8f0ea", minHeight: "100vh" }}>
      <h1 style={{ color: "#3f5f4a" }}>留言墙</h1>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="昵称（可空）" maxLength={20} style={{ padding: 8, borderRadius: 6, border: "1px solid #b7c9bd" }} />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" maxLength={500} rows={3} style={{ padding: 8, borderRadius: 6, border: "1px solid #b7c9bd" }} />
        <button type="submit" style={{ padding: 8, borderRadius: 6, border: "none", background: "#6b8f7a", color: "#fff" }}>留言</button>
      </form>
      <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {items.map((m) => (
          <li key={m.id} style={{ background: "#fff", padding: 12, borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: "#7a8f81" }}>{m.nickname || "匿名"} · {new Date(m.createdAt).toLocaleString()}</div>
            <div style={{ marginTop: 6, whiteSpace: "pre-wrap" }}>{m.content}</div>
            {isAdmin && <button onClick={() => del(m.id)} style={{ marginTop: 6, fontSize: 12, color: "#b33" }}>删除</button>}
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 32, textAlign: "center" }}>
        {!isAdmin && !showUnlock && <button onClick={() => setShowUnlock(true)} style={{ fontSize: 12, color: "#9ab" }}>管理</button>}
        {showUnlock && (
          <div style={{ display: "inline-flex", gap: 8 }}>
            <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="密钥" type="password" style={{ padding: 6, borderRadius: 6, border: "1px solid #b7c9bd" }} />
            <button onClick={unlock} style={{ padding: 6, borderRadius: 6, border: "none", background: "#6b8f7a", color: "#fff" }}>确认</button>
          </div>
        )}
      </div>
    </main>
  );
}
