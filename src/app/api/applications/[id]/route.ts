import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addApplicationNote, deleteApplication, handoverApplication, updateApplicationStatus } from "@/services/application.service";
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    const result = await deleteApplication(user, id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal menghapus" }, { status: 400 });
  }
}
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    const history = body.action === "addNote" ? await addApplicationNote(user, id, body.note || "") : body.action === "handover" ? await handoverApplication(user, id) : await updateApplicationStatus(user, id, body.statusId, body.note);
    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Gagal memperbarui" }, { status: 400 });
  }
}
