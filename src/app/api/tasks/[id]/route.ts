import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

const DB_NAME = "task_manager";
const COLLECTION = "tasks";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({} as any));
  const update: any = {};
  if (typeof body.title === "string") update.title = body.title.trim();
  if (typeof body.completed === "boolean") update.completed = body.completed;
  if (typeof body.dueDate === "string" || body.dueDate === null)
    update.dueDate = body.dueDate;

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const _id = new ObjectId(id);

  const res = await db.collection(COLLECTION).findOneAndUpdate(
    { _id },
    { $set: update },
    { returnDocument: "after" }
  );

  if (!res) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const doc = res as any;
  return NextResponse.json(
    {
      id: doc._id.toString(),
      title: doc.title,
      completed: doc.completed,
      dueDate: doc.dueDate ?? null,
      createdAt: doc.createdAt,
    },
    { status: 200 }
  );
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "invalid id" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const res = await db.collection(COLLECTION).deleteOne({ _id: new ObjectId(id) });

  if (res.deletedCount === 0) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
