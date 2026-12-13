import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "crypto";

const prisma = new PrismaClient();
const COOKIE = "admin_key";
const MAX_LEN = 500;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET missing");
  return new TextEncoder().encode(s);
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  if (x.length !== y.length) return false;
  return timingSafeEqual(x, y);
}

async function isAdmin(req: NextRequest) {
  const t = req.cookies.get(COOKIE)?.value;
  if (!t) return false;
  try {
    const { payload } = await jwtVerify(t, secret());
    return payload.role === "admin";
  } catch { return false; }
}

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const p = params.path.join("/");
  if (p === "messages") {
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? 1));
    const size = 20;
    const [items, total] = await Promise.all([
      prisma.message.findMany({ where: { deletedAt: null }, orderBy: { createdAt: "desc" }, skip: (page - 1) * size, take: size }),
      prisma.message.count({ where: { deletedAt: null } }),
    ]);
    return NextResponse.json({ items, total, page, size });
  }
  
  if (p === "theme") {
    const config = await prisma.config.findUnique({ where: { id: "singleton" } });
    if (config) {
      // 从 bgImage 字段里拆分出背景图和字体
      let actualBgImage = config.bgImage || "";
      let fontFamily = "sans-serif";
      if (actualBgImage.startsWith("FONT:")) {
        const parts = actualBgImage.split("|");
        fontFamily = parts[1] || "sans-serif";
        actualBgImage = parts[2] || "";
      }
      return NextResponse.json({ ...config, bgImage: actualBgImage, fontFamily });
    }
    return NextResponse.json({});
  }
  
  return NextResponse.json({ error: "not found" }, { status: 404 });
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const p = params.path.join("/");

  if (p === "messages") {
    let body: any;
    try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content || content.length > MAX_LEN) return NextResponse.json({ error: "invalid content" }, { status: 400 });
    const nickname = typeof body.nickname === "string" && body.nickname.trim() ? body.nickname.trim().slice(0, 20) : null;
    const msg = await prisma.message.create({ data: { content, nickname } });
    return NextResponse.json(msg, { status: 201 });
  }

  if (p === "admin/unlock") {
    let body: any;
    try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
    const key = process.env.ADMIN_KEY ?? "";
    if (!key || !safeEqual(body.key ?? "", key)) return NextResponse.json({ error: "invalid key" }, { status: 401 });
    const token = await new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(secret());
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 30 * 24 * 3600 });
    return res;
  }
  
  if (p === "admin/theme") {
    if (!(await isAdmin(req))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    let body: any;
    try { body = await req.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
    
    // 把字体和图片拼在一起存进 bgImage 字段
    const packedBgImage = `FONT:${body.fontFamily || "sans-serif"}|${body.bgImage || ""}`;

    const config = await prisma.config.upsert({
      where: { id: "singleton" },
      update: {
        bgColor: body.bgColor,
        bgImage: packedBgImage,
        boxBg: body.boxBg,
        textColor: body.textColor,
        opacity: Number(body.opacity)
      },
      create: {
        id: "singleton",
        bgColor: body.bgColor,
        bgImage: packedBgImage,
        boxBg: body.boxBg,
        textColor: body.textColor,
        opacity: Number(body.opacity)
      }
    });
    return NextResponse.json(config);
  }

  return NextResponse.json({ error: "not found" }, { status: 404 });
}

export async function DELETE(req: NextRequest, { params }: { params: { path: string[] } }) {
  const p = params.path.join("/");
  const m = p.match(/^admin\/messages\/(.+)$/);
  if (!m) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!(await isAdmin(req))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await prisma.message.update({ where: { id: m[1] }, data: { deletedAt: new Date() } });
  return NextResponse.json({ ok: true });
}
