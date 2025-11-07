import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";

export default function Index() {
  const [jobs, setJobs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then((d) => setJobs(d.jobs || []))
      .catch(() => {});
  }, []);

  const signInGoogle = () => (window.location.href = "/api/auth/google");
  const signInLinkedIn = () => (window.location.href = "/api/auth/linkedin");

  return (
    <Layout>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_50%_-20%,hsl(var(--primary)/0.25),transparent_60%)]" />
        <div className="container py-20 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            Freelance OS • Job Matching • Task Boards • Secure Payments
          </div>
          <h1 className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            Unified Freelance Collaboration Hub
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            A single workspace to find work, manage tasks, and get paid. Like Fiverr + Notion, purpose-built for modern freelancers and teams.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button size="lg" onClick={signInGoogle}>Continue with Google</Button>
            <Button size="lg" variant="outline" onClick={signInLinkedIn}>Continue with LinkedIn</Button>
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            <FeatureCard title="Smart Matching" desc="AI-assisted matching connects briefs with the right talent using skills, history, and availability."/>
            <FeatureCard title="Live Task Boards" desc="Kanban, calendar, and docs keep everyone aligned. Real-time updates, no context switching."/>
            <FeatureCard title="Secure Payments" desc="Escrow and Stripe checkout ensure on-time, protected payouts for everyone."/>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Trending Jobs</h2>
          <Link to="/dashboard" className="text-sm text-primary hover:underline">Open Workspace →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <article key={job._id} className="group rounded-xl border p-5 hover:shadow-md transition">
              <h3 className="font-semibold text-lg group-hover:text-primary">{job.title}</h3>
              <p className="mt-2 text-muted-foreground text-sm line-clamp-2">{job.description}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <div className="flex flex-wrap gap-2">
                  {(job.skills || []).map((s: string) => (
                    <span key={s} className="rounded-md bg-accent px-2 py-1 text-xs text-accent-foreground">{s}</span>
                  ))}
                </div>
                <span className="font-semibold">${" "}{job.budget}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Tasks that flow</h2>
            <p className="mt-3 text-muted-foreground">
              Plan with Kanban, track with timelines, and collaborate in docs. Everything connected, searchable, and permissioned.
            </p>
            <div className="mt-6 flex gap-3">
              <Button asChild>
                <Link to="/dashboard">Go to Workspace</Link>
              </Button>
              <Button variant="outline" onClick={signInGoogle}>Start free</Button>
            </div>
          </div>
          <div className="rounded-xl border p-4 bg-gradient-to-b from-background to-muted/30">
            <KanbanPreview />
          </div>
        </div>
      </section>
    </Layout>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border p-5 text-left bg-card/50">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}

function KanbanPreview() {
  const columns = [
    { name: "Backlog", items: ["Onboarding flow", "Style guide"] },
    { name: "In Progress", items: ["Client proposal", "Landing animations"] },
    { name: "Review", items: ["Blog draft"] },
    { name: "Done", items: ["Invoice #142"] },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {columns.map((col) => (
        <div key={col.name} className="rounded-lg border bg-background">
          <div className="px-3 py-2 text-xs font-medium text-muted-foreground border-b">{col.name}</div>
          <div className="p-3 space-y-2">
            {col.items.map((it) => (
              <div key={it} className="rounded-md border bg-card px-3 py-2 text-sm">{it}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
