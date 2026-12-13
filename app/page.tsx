"use client";
import { useEffect, useState } from "react";

type Msg = { id: string; content: string; nickname: string | null; createdAt: string };

const themes = [
  { name: "晨雾绿", bg: "#e8f0ea", boxBg: "rgba(255, 255, 255, 0.7)", text: "#2c4c3b" },
  { name: "抹茶拿铁", bg: "#d4e0d7", boxBg: "rgba(255, 255, 255, 0.5)", text: "#1e3b2e" },
  { name: "樱花粉", bg: "#fdf2f2", boxBg: "rgba(255, 255, 255, 0.6)", text: "#8c5a5a" },
  { name: "暗夜森林", bg: "#1a2a22", boxBg: "rgba(0, 0, 0, 0.4)", text: "#a8c3b3" },
];

const fontOptions = [
  { name: "默认黑体", value: "sans-serif" },
  { name: "优雅楷体", value: "'KaiTi', '楷体', serif" },
  { name: "复古宋体", value: "'SimSun', '宋体', serif" },
  { name: "圆润圆体", value: "'Microsoft YaHei', '微软雅黑', sans-serif" },
];

export default function Home() {
  const [items, setItems] = useState<Msg[]>([]);
  const [content, setContent] = useState("");
  const [nickname, setNickname] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [key, setKey] = useState("");
  const [showUnlock, setShowUnlock] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // 外观设置状态（从本地读取）
  const [bgColor, setBgColor] = useState("#e8f0ea");
  const [bgImage, setBgImage] = useState(""); 
  const [boxBg, setBoxBg] = useState("rgba(255, 255, 255, 0.7)");
  const [textColor, setTextColor] = useState("#2c4c3b");
  const [opacity, setOpacity] = useState(0.7);
  const [fontFamily, setFontFamily] = useState("sans-serif");

  async function load() {
    try {
      const r = await fetch("/api/messages");
      if (r.ok) {
        const d = await r.json();
        setItems(d.items ?? []);
      }
    } catch (e) {}
  }

  useEffect(() => {
    load();
    const saved = localStorage.getItem("wall_settings");
    if (saved) {
      const t = JSON.parse(saved);
      setBgColor(t.bgColor || "#e8f0ea");
      setBgImage(t.bgImage || "");
      setBoxBg(t.boxBg || "rgba(255, 255, 255, 0.7)");
      setTextColor(t.textColor || "#2c4c3b");
      setOpacity(t.opacity ?? 0.7);
      setFontFamily(t.fontFamily || "sans-serif");
    }
  }, []);

  function saveSetting(name: string, value: any) {
    const current = JSON.parse(localStorage.getItem("wall_settings") || "{}");
    const newSettings = { ...current, [name]: value };
    localStorage.setItem("wall_settings", JSON.stringify(newSettings));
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
    else alert("发送失败，可能太频繁");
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
    fontFamily: fontFamily,
    transition: "all 0.3s",
  };

  return (
    <main style={mainStyle}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", marginBottom: 24, textShadow: bgImage ? "0 2px 4px rgba(0,0,0,0.3)" : "none" }}>留言墙</h1>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32, background: boxBg, padding: 20, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="昵称（可空）" maxLength={20} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor, fontFamily: fontFamily }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="说点什么…" maxLength={500} rows={3} style={{ padding: 10, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", background: "rgba(255,255,255,0.5)", color: textColor, fontFamily: fontFamily }} />
          <button type="submit" style={{ padding: 12, borderRadius: 8, border: "none", background: textColor, color: bgColor, fontWeight: "bold", cursor: "pointer", fontFamily: fontFamily }}>发送留言</button>
        </form>

        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {items.map((m) => (
            <li key={m.id} style={{ background: boxBg, padding: 16, borderRadius: 16, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8, fontFamily: fontFamily }}>{m.nickname || "匿名"} · {new Date(m.createdAt).toLocaleString()}</div>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.5, fontFamily: fontFamily }}>{m.content}</div>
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
                <div style={{ marginTop: 16, background: boxBg, padding: 20, borderRadius: 16, textAlign: "left", backdropFilter: "blur(10px)", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", maxHeight: "60vh", overflowY: "auto" }}>
                  
                  <h3 style={{ margin: "0 0 16px 0" }}>一键换肤</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                    {themes.map((t) => (
                      <button key={t.name} onClick={() => {
                        setBgColor(t.bg); saveSetting("bgColor", t.bg);
                        setBoxBg(t.boxBg); saveSetting("boxBg", t.boxBg);
                        setTextColor(t.text); saveSetting("textColor", t.text);
                      }} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: t.bg, color: t.text, cursor: "pointer", fontWeight: "bold" }}>
                        {t.name}
                      </button>
                    ))}
                  </div>

                  <h3 style={{ marginBottom: 12 }}>一键切换字体</h3>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                    {fontOptions.map((f) => (
                      <button key={f.name} onClick={() => {
                        setFontFamily(f.value); saveSetting("fontFamily", f.value);
                      }} style={{ padding: "8px 12px", borderRadius: 8, border: fontFamily === f.value ? "2px solid #ff6b6b" : "1px solid rgba(0,0,0,0.2)", background: "transparent", color: textColor, cursor: "pointer", fontFamily: f.value }}>
                        {f.name}
                      </button>
                    ))}
                  </div>

                  <h3 style={{ marginBottom: 12 }}>自定义背景图</h3>
                  <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
                    <input value={bgImage} onChange={(e) => setBgImage(e.target.value)} placeholder="粘贴图片 URL" style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid rgba(0,0,0,0.1)", fontFamily: fontFamily }} />
                    <button onClick={() => saveSetting("bgImage", bgImage)} style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: textColor, color: bgColor, cursor: "pointer" }}>应用</button>
                  </div>

                  <h3 style={{ marginBottom: 12 }}>高级自定义调色</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, background: "rgba(0,0,0,0.05)", padding: 16, borderRadius: 12 }}>
                    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>背景颜色</span>
                      <input type="color" value={bgColor} onChange={(e) => { setBgColor(e.target.value); saveSetting("bgColor", e.target.value); }} style={{ width: 40, height: 30, border: "none", cursor: "pointer" }} />
                    </label>
                    <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>字体颜色</span>
                      <input type="color" value={textColor} onChange={(e) => { setTextColor(e.target.value); saveSetting("textColor", e.target.value); }} style={{ width: 40, height: 30, border: "none", cursor: "pointer" }} />
                    </label>
                    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <span>留言框透明度 ({Math.round(opacity * 100)}%)</span>
                      <input type="range" min="0" max="1" step="0.1" value={opacity} onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setOpacity(v); saveSetting("opacity", v);
                        const rgb = textColor === "#a8c3b3" ? "0, 0, 0" : "255, 255, 255";
                        const nb = `rgba(${rgb}, ${v})`;
                        setBoxBg(nb); saveSetting("boxBg", nb);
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
