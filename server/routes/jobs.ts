import { RequestHandler } from "express";
import { getJobModel, JobDoc } from "../models";

const memJobs: JobDoc[] = [
  {
    _id: "1",
    title: "Landing Page Redesign",
    budget: 1200,
    description: "Modernize our marketing page with animations and accessibility.",
    skills: ["React", "Tailwind", "Accessibility"],
  } as any,
  {
    _id: "2",
    title: "Notion Workflow Automation",
    budget: 800,
    description: "Automate content pipelines and reporting dashboards.",
    skills: ["Zapier", "Notion API", "TypeScript"],
  } as any,
];

export const listJobs: RequestHandler = async (_req, res) => {
  try {
    const Job = getJobModel();
    if (Job) {
      const jobs = await Job.find({}).sort({ createdAt: -1 }).lean();
      return res.json({ jobs });
    }
    return res.json({ jobs: memJobs });
  } catch (e) {
    res.status(500).json({ error: "Failed to list jobs" });
  }
};
