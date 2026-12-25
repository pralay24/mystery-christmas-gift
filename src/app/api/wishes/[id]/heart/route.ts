import { NextRequest, NextResponse } from "next/server";
import { ensureWishesTable, getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid wish id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const action = (body as { action?: unknown })?.action;
  if (action !== "like" && action !== "unlike") {
    return NextResponse.json(
      { error: "Action must be 'like' or 'unlike'." },
      { status: 400 }
    );
  }

  const delta = action === "like" ? 1 : -1;

  try {
    await ensureWishesTable();
    const sql = getSql();

    const rows = (await sql`
      UPDATE wishes
      SET hearts = GREATEST(0, hearts + ${delta})
      WHERE id = ${id}
      RETURNING id, hearts
    `) as Array<{ id: string; hearts: number }>;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Wish not found." }, { status: 404 });
    }

    return NextResponse.json({
      id: rows[0].id,
      hearts: Number(rows[0].hearts) || 0,
    });
  } catch (err) {
    console.error("POST /api/wishes/[id]/heart failed:", err);
    return NextResponse.json(
      { error: "Unable to update heart count." },
      { status: 500 }
    );
  }
}
