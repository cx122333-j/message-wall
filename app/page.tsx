"use client";
import { useEffect, useState } from "react";

type Msg = { id: string; content: string; nickname: string | null; createdAt: string };

// 预设主题
const themes = [
  { name: "晨雾绿", bg: "#e8f0ea", boxBg: "rgba(255, 255, 255, 0.7)", text: "#2c4c3b" },
  { name: "抹茶拿铁", bg: "#d4e0d7", boxBg: "rgba(255, 255, 255, 0.5)", text: "#1e3b2e" },
  { name: "樱花粉", bg: "#fdf2f2", boxBg: "rgba(255, 255, 255, 0.6)", text: "#8c5a5a" },
  { name: "暗夜森林", bg: "#1a2a22", boxBg: "rgba(0, 0, 0, 0.4)", text: "#a8c3b3" },
];

// 留言框的预设颜色块（带圆角预览）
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

  // 外观设置状态
  const [bgColor, setBgColor] = useState("#e8f0ea");
  const [bgImage, setBgImage] = useState(""); 
  const [boxBg, setBoxBg] = useState("rgba(255, 255, 255, 0.7)");
  const [textColor, setTextColor] = useState("#2c4c3b");
  const [opacity, setOpacity] = useState(0.7);

  async function load() {
    const r = await fetch("/api/messages");
    const d = await r.json();
    setItems(d.items ?? []);
  }

  async function loadTheme() {
    try {
      const r = await fetch("/api/theme");
      if (r.ok) {
        const t = await r.json();
        setBgColor(t.bgColor || "#e8f0ea");
        setBgImage(t.bgImage || "");
        setBoxBg(t.boxBg || "rgba(255, 255, 255, 0.7)");
        setTextColor(t.textColor || "#2c4c3b");
        setOpacity(t.opacity ?? 0.7);
      }
    } catch (e) {}
  }

  useEffect(() => {
    load();
    loadTheme();
  }, []);

  async function saveTheme(newBg: string, newImg: string, newBox: string, newText: string, newOpacity: number) {
    setBgColor(newBg);
    setBgImage(newImg);
    setBoxBg(newBox);
    setTextColor(newText);
    setOpacity(newOpacity);
    await fetch("/api/admin/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bgColor: newBg, bgImage: newImg, boxBg: newBox, textColor: newText, opacity: newOpacity })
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
    else alert("发送失败，可能太频繁或网络错误");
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
    else alert("删除失败");
  }

  const mainStyle: React.CSSProperties = {
    minHeight: "100vh",
    backgroundColor: bgColor,
    backgroundImage: bgImage ? `url(${bgImage})` : "none",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    color: textColor,
    padding: "24px",
    fontFamily: "sans-serif",
    transition: "background-color 0.3s",
  };

  return (
    <main style={mainStyle}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: 24, textShadow: bgImage ? "0 2px 4px rgba(0,0,0,0.3)" : "none" }}>留言墙</h1>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, background: boxBg, padding: 20, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="昵称（可空）" maxLength={20} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" maxLength={500} rows={3} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor }} />
          <button type="submit" style={{ padding: 12, borderRadius: 8, border: "none", background: textColor, color: bgColor, fontWeight: "bold", cursor: "pointer" }}>发送留言</button>
        </form>

        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((m) => (
            <li key={m.id} style={{ background: boxBg, padding: 16, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{m.nickname || "匿名"} · {new Date(m.createdAt).toLocaleString()}</div>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{m.content}</div>
              {isAdmin && <button onClick={() => del(m.id)} style={{ marginTop: 12, fontSize: 12, color: "#ff6b6b", background: "none", border: "none", cursor: "pointer", padding: 0 }}>删除</button>}
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 48, textAlign: "center", paddingBottom: 40 }}>
          {!isAdmin && !showUnlock && <button onClick={() => setShowUnlock(true)} style={{ fontSize: 12, opacity: 0.6, background: "none", border: "none", cursor: "pointer", color: textColor }}>管理员入口</button>}
          {showUnlock && (
            <div style={{ display: "inline-flex", gap: 8 }}>
              <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="输入密钥" type="password" style={{ padding: 8, borderRadius: 8, border: "1px solid rgba(0,0,0,0.2)", background: "rgba(255,255,255,0.8)" }} />
              <button onClick={unlock} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: textColor, color: bgColor, cursor: "pointer" }}>进入</button>
            </div>
          )}
          {isAdmin && (
            <div style={{ marginTop: 16 }}>
              <button onClick={() => setShowSettings(!showSettings)} style={{ padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(0,0,0,0.2)", background: boxBg, color: textColor, cursor: "pointer", backdropFilter: "blur(5px)" }}>
                {showSettings ? "收起设置" : "⚙️ 页面设置"}
              </button>
              
              {showSettings && (
                <div style={{ marginTop: 16, background: boxBg, padding: 20, borderRadius: 16, textAlign: "left", backdropFilter: "blur(10px)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                  <h3 style={{ margin: "0 0 16px 0" }}>一键换肤（全平台同步）</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                    {themes.map((t) => (
                      <button key={t.name} onClick={() => saveTheme(t.bg, "", t.boxBg, t.text, opacity)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: t.bg, color: t.text, cursor: "pointer", fontWeight: "bold" }}>
                        {t.name}
                      </button>
                    ))}
                  </div>

                  <h3 style={{ marginBottom: 12 }}>留言框颜色</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                    {boxColors.map((c) => (
                      <div 
                        key={c.name} 
                        onClick={() => saveTheme(bgColor, bgImage, c.value, textColor, opacity)} 
                        title={c.name}
                        style={{ 
                          width: 40, height: 40, borderRadius: 8, background: c.value, cursor: "pointer", 
                          border: boxBg === c.value ? "3px solid #ff6b6b" : "1px solid rgba(0,0,0,0.2)",
                          backdropFilter: "blur(10px)"
                        }} 
                      />
                    ))}
                  </div>

                  <h3 style={{ marginBottom: 12 }}>自定义背景图</h3>
                  <label style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input value={bgImage} onChange={(e) => setBgImage(e.target.value)} placeholder="粘贴 GitHub 图片链接" style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)" }} />
                      <button onClick={() => saveTheme(bgColor, bgImage, boxBg, textColor, opacity)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: textColor, color: bgColor, cursor: "pointer" }}>应用</button>
                    </div>
                  </label>
                  
                  <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span>留言框透明度 ({Math.round(opacity * 100)}%)</span>
                    <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      const rgb = textColor === "#a8c3b3" || textColor === "#ffffff" ? "0, 0, 0" : "255, 255, 255";
                      saveTheme(bgColor, bgImage, `rgba(${rgb}, ${v})`, tex
