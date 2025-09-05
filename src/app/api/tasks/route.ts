import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

type TaskDoc = {
  _id?: ObjectId;
  title: string;
  completed: boolean;
  dueDate?: string | null; // ISO date string (YYYY-MM-DD)
  createdAt: string;       // ISO timestamp
};

const DB_NAME = "task_manager";
const COLLECTION = "tasks";

export async function GET() {
  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const tasks = await db
    .collection<TaskDoc>(COLLECTION)
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  // serialize _id
  const data = tasks.map(t => ({
    id: t._id?.toString(),
    title: t.title,
    completed: t.completed,
    dueDate: t.dueDate ?? null,
    createdAt: t.createdAt,
  }));

  return NextResponse.json(data, { status: 200 });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const task: TaskDoc = {
    title: body.title.trim(),
    completed: false,
    dueDate: body.dueDate && typeof body.dueDate === "string" ? body.dueDate : null,
    createdAt: new Date().toISOString(),
  };

  const client = await clientPromise;
  const db = client.db(DB_NAME);
  const res = await db.collection<TaskDoc>(COLLECTION).insertOne(task);

  return NextResponse.json(
    { id: res.insertedId.toString(), ...task },
    { status: 201 }
  );
}
