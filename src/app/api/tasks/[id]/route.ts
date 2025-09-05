import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

type TaskDoc = {
  title: string;
  completed: boolean;
  dueDate?: string | null;
  createdAt: string;
};

const DB_NAME = "task_manager";
const COLLECTION = "tasks";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  // Parse and narrow the body
  const body = (await req.json().catch(() => ({}))) as Partial<{
    title: string;
    completed: boolean;
    dueDate: string | null;
  }>;

  const update: Partial<TaskDoc> = {};
  if (typeof body.title === "string") update.title = body.title.trim();
  if (typeof body.completed === "boolean") update.completed = body.completed;
  if (typeof body.dueDate === "string" || body.dueDate === null) {
    update.dueDate = body.dueDate ?? null;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const col = db.collection<TaskDoc>(COLLECTION);
  const _id = new ObjectId(id);

  // 1) Update the document
  const upd = await col.updateOne({ _id }, { $set: update });
  if (upd.matchedCount === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  // 2) Fetch the updated document
  const doc = await col.findOne({ _id });
  if (!doc) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json(
    {
      id,
      title: doc.title,
      completed: doc.completed,
      dueDate: doc.dueDate ?? null,
      createdAt: doc.createdAt,
    },
    { status: 200 }
  );
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const col = db.collection<TaskDoc>(COLLECTION);

  const res = await col.deleteOne({ _id: new ObjectId(id) });
  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
