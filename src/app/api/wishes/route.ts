import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureWishesTable, getSql } from "@/lib/db";
import { validateWishInput } from "@/lib/wishValidation";
import type { WishItem } from "@/types";

export const dynamic = "force-dynamic";

const TONES: WishItem["tone"][] = ["gold", "ruby", "emerald", "midnight"];

interface WishRow {
  id: string;
  name: string;
  message: string;
  tone: string;
  hearts: number;
  created_at: string | Date;
}

function normalizeTone(value: string): WishItem["tone"] {
  if (value === "ruby" || value === "emerald" || value === "midnight") {
    return value;
  }
  return "gold";
}

function rowToWish(row: WishRow): WishItem {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    tone: normalizeTone(row.tone),
    hearts: Number(row.hearts) || 0,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : new Date(row.created_at).toISOString(),
  };
}

export async function GET() {
  try {
    await ensureWishesTable();
    const sql = getSql();
    const rows = (await sql`
      SELECT id, name, message, tone, hearts, created_at
      FROM wishes
      ORDER BY created_at DESC
      LIMIT 100
    `) as WishRow[];

    return NextResponse.json(
      { wishes: rows.map(rowToWish) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/wishes failed:", err);
    return NextResponse.json(
      { error: "Unable to load wishes right now. Please try again shortly." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const name =
    typeof (body as { name?: unknown })?.name === "string"
      ? (body as { name: string }).name
      : "";
  const message =
    typeof (body as { message?: unknown })?.message === "string"
      ? (body as { message: string }).message
      : "";

  const errors = validateWishInput({ name, message });
  if (errors.name || errors.message) {
    return NextResponse.json(
      { error: errors.name || errors.message, errors },
      { status: 400 }
    );
  }

  try {
    await ensureWishesTable();
    const sql = getSql();

    const id = crypto.randomUUID();
    const deleteToken = crypto.randomBytes(24).toString("hex");
    const deleteTokenHash = crypto
      .createHash("sha256")
      .update(deleteToken)
      .digest("hex");

    const countRows = (await sql`SELECT COUNT(*)::int AS count FROM wishes`) as Array<{
      count: number;
    }>;
    const tone = TONES[(countRows[0]?.count ?? 0) % TONES.length];

    const inserted = (await sql`
      INSERT INTO wishes (id, name, message, tone, hearts, delete_token_hash)
      VALUES (${id}, ${name.trim()}, ${message.trim()}, ${tone}, 0, ${deleteTokenHash})
      RETURNING id, name, message, tone, hearts, created_at
    `) as WishRow[];

    return NextResponse.json(
      { wish: rowToWish(inserted[0]), deleteToken },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wishes failed:", err);
    return NextResponse.json(
      { error: "Could not save your wish right now. Please try again." },
      { status: 500 }
    );
  }
}
