"use client";
import { useEffect, useState } from "react";

type Msg = { id: string; content: string; nickname: string | null; createdAt: string };

// 预设的低饱和绿色系主题
const themes = [
  { name: "晨雾绿", bg: "#e8f0ea", boxBg: "rgba(255, 255, 255, 0.7)", text: "#2c4c3b" },
  { name: "抹茶拿铁", bg: "#d4e0d7", boxBg: "rgba(255, 255, 255, 0.5)", text: "#1e3b2e" },
  { name: "薄荷微风", bg: "#cce3d3", boxBg: "rgba(255, 255, 255, 0.6)", text: "#365a48" },
  { name: "暗夜森林", bg: "#1a2a22", boxBg: "rgba(0, 0, 0, 0.4)", text: "#a8c3b3" },
];

export default function Home() {
  const [items, setItems] = useState<Msg[]>([]);
  const [content, setContent] = useState("");
  const [nickname, setNickname] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [key, setKey] = useState("");
  const [showUnlock, setShowUnlock] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // 外观设置状态
  const [bgColor, setBgColor] = useState("#e8f0ea");
  const [boxBg, setBoxBg] = useState("rgba(255, 255, 255, 0.7)");
  const [textColor, setTextColor] = useState("#2c4c3b");
  const [opacity, setOpacity] = useState(0.7); // 0 到 1

  async function load() {
    const r = await fetch("/api/messages");
    const d = await r.json();
    setItems(d.items ?? []);
  }

  useEffect(() => {
    load();
    // 从本地存储读取管理员设置的主题
    const savedTheme = localStorage.getItem("wall_theme");
    if (savedTheme) {
      const t = JSON.parse(savedTheme);
      setBgColor(t.bgColor);
      setBoxBg(t.boxBg);
      setTextColor(t.textColor);
      setOpacity(t.opacity);
    }
  }, []);

  // 保存设置到本地并更新状态
  function saveTheme(newBg: string, newBox: string, newText: string, newOpacity: number) {
    setBgColor(newBg);
    setBoxBg(newBox);
    setTextColor(newText);
    setOpacity(newOpacity);
    localStorage.setItem("wall_theme", JSON.stringify({ bgColor: newBg, boxBg: newBox, textColor: newText, opacity: newOpacity }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const r = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, nickname }),
    });
    if (r.ok) {
      setContent("");
      setNickname("");
      load();
    } else alert("发送失败，可能太频繁或网络错误");
  }

  async function unlock() {
    const r = await fetch("/api/admin/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    if (r.ok) {
      setIsAdmin(true);
      setShowUnlock(false);
      setKey("");
    } else alert("密钥不对");
  }

  async function del(id: string) {
    if (!confirm("删除这条？")) return;
    const r = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (r.ok) load();
    else alert("删除失败");
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: bgColor, color: textColor, padding: "24px", fontFamily: "sans-serif", transition: "all 0.3s" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: 24 }}>留言墙</h1>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, background: boxBg, padding: 20, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="昵称（可空）" maxLength={20} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" maxLength={500} rows={3} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor }} />
          <button type="submit" style={{ padding: 12, borderRadius: 8, border: "none", background: textColor, color: bgColor, fontWeight: "bold", cursor: "pointer" }}>发送留言</button>
        </form>

        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((m) => (
            <li key={m.id} style={{ background: boxBg, padding: 16, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)" }}>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{m.nickname || "匿名"} · {new Date(m.createdAt).toLocaleString()}</div>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{m.content}</div>
              {isAdmin && <button onClick={() => del(m.id)} style={{ marginTop: 12, fontSize: 12, color: "#ff6b6b", background: "none", border: "none", cursor: "pointer", padding: 0 }}>删除</button>}
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 48, textAlign: "center", paddingBottom: 40 }}>
          {!isAdmin && !showUnlock && <button onClick={() => setShowUnlock(true)} style={{ fontSize: 12, opacity: 0.5, background: "none", border: "none", cursor: "pointer", color: textColor }}>管理员入口</button>}
          {showUnlock && (
            <div style={{ display: "inline-flex", gap: 8 }}>
              <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="输入密钥" type="password" style={{ padding: 8, borderRadius: 8, border: "1px solid rgba(0,0,0,0.2)", background: "rgba(255,255,255,0.8)" }} />
              <button onClick={unlock} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: textColor, color: bgColor, cursor: "pointer" }}>进入</button>
            </div>
          )}
          {isAdmin && (
            <div style={{ marginTop: 16 }}>
              <button onClick={() => setShowSettings(!showSettings)} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(0,0,0,0.2)", background: "transparent", color: textColor, cursor: "pointer" }}>
                {showSettings ? "收起设置" : "⚙️ 页面设置"}
              </button>
              
              {showSettings && (
                <div style={{ marginTop: 16, background: boxBg, padding: 20, borderRadius: 16, textAlign: "left", backdropFilter: "blur(10px)" }}>
                  <h3 style={{ marginTop: 0 }}>预设主题</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                    {themes.map((t) => (
                      <button key={t.name} onClick={() => saveTheme(t.bg, t.boxBg, t.text, opacity)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: t.bg, color: t.text, cursor: "pointer", fontWeight: "bold" }}>
                        {t.name}
                      </button>
                    ))}
                  </div>

                  <h3>自定义调节</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>背景颜色</span>
                      <input type="color" value={bgColor} onChange={(e) => saveTheme(e.target.value, boxBg, textColor, opacity)} style={{ width: 40, height: 30, border: "none", cursor: "pointer" }} />
                    </label>
                    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>字体颜色</span>
                      <input type="color" value={textColor} onChange={(e) => saveTheme(bgColor, boxBg, e.target.value, opacity)} style={{ width: 40, height: 30, border: "none", cursor: "pointer" }} />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <span>留言框透明度 ({Math.round(opacity * 100)}%)</span>
                      <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        // 根据深浅色模式自动调整透明背景
                        const rgb = textColor === "#a8c3b3" ? "0, 0, 0" : "255, 255, 255";
                        saveTheme(bgColor, `rgba(${rgb}, ${v})`, textColor, v);
                      }} />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
  }
