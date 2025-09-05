"use client";

import { useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string | null;   // YYYY-MM-DD
  createdAt: string;        // ISO
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState<string>("");
  const [loading, setLoading] = useState(true);

  async function fetchTasks() {
    setLoading(true);
    const res = await fetch("/api/tasks", { cache: "no-store" });
    if (!res.ok) {
      setTasks([]);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setTasks(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        dueDate: dueDate ? dueDate : null,
      }),
    });
    if (res.ok) {
      setTitle("");
      setDueDate("");
      fetchTasks();
    }
  }

  async function toggleTask(t: Task) {
    await fetch(`/api/tasks/${t.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !t.completed }),
    });
    fetchTasks();
  }

  async function deleteTask(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">Task Manager</h1>

      <form onSubmit={addTask} className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task title..."
          className="flex-1 rounded-md border px-3 py-2"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-md border px-3 py-2"
        />
        <button type="submit" className="rounded-md border px-4 py-2 hover:bg-gray-50">
          Add
        </button>
      </form>

      {loading ? (
        <p className="text-gray-600">Loading…</p>
      ) : tasks.length === 0 ? (
        <p className="text-gray-600">No tasks yet. Add one above!</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between rounded-md border px-3 py-2"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTask(t)}
                  className="size-4"
                />
                <div>
                  <div className={`font-medium ${t.completed ? "line-through text-gray-500" : ""}`}>
                    {t.title}
                  </div>
                  <div className="text-xs text-gray-500">
                    {t.dueDate ? `Due: ${t.dueDate}` : "No due date"}
                  </div>
                </div>
              </div>
              <button
                onClick={() => deleteTask(t.id)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
