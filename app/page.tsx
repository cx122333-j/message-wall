"use client";
import { useEffect, useState } from "react";

type Msg = { id: string; content: string; nickname: string | null; createdAt: string };

const boxColors = [
  { name: "半透明白", value: "rgba(255, 255, 255, 0.7)" },
  { name: "半透明黑", value: "rgba(0, 0, 0, 0.4)" },
  { name: "樱花粉", value: "rgba(253, 242, 242, 0.8)" },
  { name: "天空蓝", value: "rgba(230, 240, 250, 0.8)" },
  { name: "浅草绿", value: "rgba(232, 240, 234, 0.8)" },
  { name: "奶油黄", value: "rgba(255, 250, 230, 0.8)" },
];

export default function Home() {
  const [items, setItems] = useState<Msg[]>([]);
  const [content, setContent] = useState("");
  const [nickname, setNickname] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [key, setKey] = useState("");
  const [showUnlock, setShowUnlock] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [bg, setBg] = useState("#e8f0ea");
  const [img, setImg] = useState("");
  const [box, setBox] = useState("rgba(255, 255, 255, 0.7)");
  const [text, setText] = useState("#2c4c3b");
  const [opacity, setOpacity] = useState(0.7);
  const [font, setFont] = useState("sans-serif");

  async function load() {
    try {
      const r = await fetch("/api/messages");
      if (r.ok) {
        const d = await r.json();
        setItems(d.items ?? []);
      }
    } catch (e) {}
  }

  async function loadTheme() {
    try {
      const r = await fetch("/api/theme");
      if (r.ok) {
        const t = await r.json();
        if (t.id) {
          setBg(t.bgColor);
          setImg(t.bgImage || "");
          setBox(t.boxBg);
          setText(t.textColor);
          setOpacity(t.opacity);
          setFont(t.fontFamily || "sans-serif");
        }
      }
    } catch (e) {}
  }

  useEffect(() => {
    load();
    loadTheme();
  }, []);

  async function saveTheme(newBg: string, newImg: string, newBox: string, newText: string, newOpacity: number, newFont: string) {
    setBg(newBg); setImg(newImg); setBox(newBox); setText(newText); setOpacity(newOpacity); setFont(newFont);
    await fetch("/api/admin/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bgColor: newBg, bgImage: newImg, boxBg: newBox, textColor: newText, opacity: newOpacity, fontFamily: newFont })
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const r = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, nickname }),
    });
    if (r.ok) { setContent(""); setNickname(""); load(); }
  }

  async function unlock() {
    const r = await fetch("/api/admin/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });
    if (r.ok) { setIsAdmin(true); setShowUnlock(false); setKey(""); }
    else alert("密钥不对");
  }

  async function del(id: string) {
    if (!confirm("删除这条？")) return;
    const r = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (r.ok) load();
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: bg, backgroundImage: img ? `url(${img})` : "none", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed", color: text, padding: "24px", fontFamily: font, transition: "all 0.3s" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: 24, textShadow: img ? "0 2px 4px rgba(0,0,0,0.3)" : "none" }}>留言墙</h1>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, background: box, padding: 20, borderRadius: 16, backdropFilter: "blur(10px)" }}>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="昵称（可空）" maxLength={20} style={{ padding: 10, borderRadius: 8, border: "none", color: text, fontFamily: font }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" maxLength={500} rows={3} style={{ padding: 10, borderRadius: 8, border: "none", color: text, fontFamily: font }} />
          <button type="submit" style={{ padding: 12, borderRadius: 8, border: "none", background: text, color: bg, fontWeight: "bold", fontFamily: font }}>发送留言</button>
        </form>

        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((m) => (
            <li key={m.id} style={{ background: box, padding: 16, borderRadius: 16, backdropFilter: "blur(10px)" }}>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{m.nickname || "匿名"} · {new Date(m.createdAt).toLocaleString()}</div>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{m.content}</div>
              {isAdmin && <button onClick={() => del(m.id)} style={{ marginTop: 12, fontSize: 12, color: "#ff6b6b", background: "none", border: "none" }}>删除</button>}
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 48, textAlign: "center", paddingBottom: 40 }}>
          {!isAdmin && !showUnlock && <button onClick={() => setShowUnlock(true)} style={{ fontSize: 12, opacity: 0.6, background: "none", border: "none", color: text }}>管理员入口</button>}
          {showUnlock && (
            <div style={{ display: "inline-flex", gap: 8 }}>
              <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="密钥" type="password" style={{ padding: 8, borderRadius: 8, border: "none" }} />
              <button onClick={unlock} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: text, color: bg }}>进入</button>
            </div>
          )}
          {isAdmin && (
            <div style={{ marginTop: 16 }}>
              <button onClick={() => setShowSettings(!showSettings)} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid " + text, background: "transparent", color: text }}>
                {showSettings ? "收起设置" : "⚙️ 页面设置"}
              </button>
              
              {showSettings && (
                <div style={{ marginTop: 16, background: box, padding: 20, borderRadius: 16, textAlign: "left", backdropFilter: "blur(10px)" }}>
                  
                  <h3 style={{ marginTop: 0 }}>字体切换</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                    <button onClick={() => saveTheme(bg, img, box, text, opacity, "sans-serif")} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", background: font === "sans-serif" ? "#ff6b6b" : "transparent", color: font === "sans-serif" ? "#fff" : text }}>
                      默认黑体
                    </button>
                    <button onClick={() => saveTheme(bg, img, box, text, opacity, "'STKaiti', 'KaiTi', '楷体', serif")} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #ccc", background: font.includes("KaiTi") ? "#ff6b6b" : "transparent", color: font.includes("KaiTi") ? "#fff" : text, fontFamily: "'STKaiti', 'KaiTi', '楷体', serif" }}>
                      优雅楷体
                    </button>
                  </div>

                  <h3>留言框颜色</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                    {boxColors.map(c => (
                      <div key={c.name} onClick={() => saveTheme(bg, img, c.value, text, opacity, font)} title={c.name} style={{ width: 36, height: 36, borderRadius: "50%", background: c.value, cursor: "pointer", border: box === c.value ? "3px solid #ff6b6b" : "1px solid #ccc", backdropFilter: "blur(5px)" }} />
                    ))}
                  </div>

                  <h3>背景图片</h3>
                  <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                    <input value={img} onChange={(e) => setImg(e.target.value)} placeholder="粘贴图片 URL" style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #ccc" }} />
                    <button onClick={() => saveTheme(bg, img, box, text, opacity, font)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: text, color: bg }}>应用</button>
                  </div>

                  <h3>高级自定义</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, background: "rgba(0,0,0,0.05)", padding: 12, borderRadius: 8 }}>
                    <label style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>背景颜色</span>
                      <input type="color" value={bg} onChange={(e) => saveTheme(e.target.value, img, box, text, opacity, font)} />
                    </label>
                    <label style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>字体颜色</span>
                      <input type="color" value={text} onChange={(e) => saveTheme(bg, img, box, e.target.value, opacity, font)} />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                      <span>留言框透明度 ({Math.round(opacity * 100)}%)</span>
                      <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        const rgb = text === "#a8c3b3" ? "0, 0, 0" : "255, 255, 255";
                        saveTheme(bg, img, "rgba(" + rgb + ", " + v + ")", text, v, font);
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
