import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { toggleUpvote } from "@/lib/db";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await toggleUpvote(id, member.id);
  return NextResponse.json({ ok: true, ...result });
}
