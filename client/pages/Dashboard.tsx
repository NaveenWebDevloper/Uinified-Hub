import { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([]);

  const load = () => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((d) => setTasks(d.tasks || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const createTask = async () => {
    const title = prompt("Task title");
    if (!title) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    load();
  };

  const pay = async () => {
    const priceId = prompt("Enter Stripe Price ID (e.g. price_123)");
    if (!priceId) return;
    const res = await fetch("/api/payments/checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  return (
    <Layout>
      <section className="container py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-bold">Workspace</h1>
          <div className="flex gap-2">
            <Button onClick={createTask}>New Task</Button>
            <Button variant="outline" onClick={pay}>Request Payment</Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <TaskColumn name="Backlog" items={tasks.filter((t) => t.status === "backlog")} />
          <TaskColumn name="In Progress" items={tasks.filter((t) => t.status === "in_progress")} />
          <TaskColumn name="Review" items={tasks.filter((t) => t.status === "review")} />
          <TaskColumn name="Done" items={tasks.filter((t) => t.status === "done")} />
        </div>
      </section>
    </Layout>
  );
}

function TaskColumn({ name, items }: { name: string; items: any[] }) {
  return (
    <div className="rounded-xl border bg-card/50">
      <div className="px-4 py-2 text-xs font-medium text-muted-foreground border-b">{name}</div>
      <div className="p-3 space-y-2">
        {items.length === 0 && (
          <div className="text-xs text-muted-foreground">No tasks</div>
        )}
        {items.map((t) => (
          <div key={t._id} className="rounded-md border bg-background px-3 py-2 text-sm">
            {t.title}
          </div>
        ))}
      </div>
    </div>
  );
}
