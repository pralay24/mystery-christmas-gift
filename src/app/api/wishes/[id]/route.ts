import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ensureWishesTable, getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid wish id." }, { status: 400 });
  }

  const deleteToken = req.headers.get("x-delete-token")?.trim() || "";
  if (!deleteToken) {
    return NextResponse.json(
      { error: "Missing ownership token for this wish." },
      { status: 403 }
    );
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(deleteToken)
    .digest("hex");

  try {
    await ensureWishesTable();
    const sql = getSql();

    const deleted = (await sql`
      DELETE FROM wishes
      WHERE id = ${id} AND delete_token_hash = ${tokenHash}
      RETURNING id
    `) as Array<{ id: string }>;

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "You can only delete wishes posted from this browser." },
        { status: 403 }
      );
    }

    return NextResponse.json({ deleted: true, id: deleted[0].id });
  } catch (err) {
    console.error("DELETE /api/wishes/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to delete wish right now." },
      { status: 500 }
    );
  }
}
