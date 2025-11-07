import { RequestHandler } from "express";
import { getTaskModel, TaskDoc } from "../models";

const memTasks: TaskDoc[] = [] as any;

export const listTasks: RequestHandler = async (req, res) => {
  try {
    const Task = getTaskModel();
    if (Task) {
      const tasks = await Task.find({}).sort({ createdAt: -1 }).lean();
      return res.json({ tasks });
    }
    return res.json({ tasks: memTasks });
  } catch (e) {
    res.status(500).json({ error: "Failed to list tasks" });
  }
};

export const createTask: RequestHandler = async (req, res) => {
  try {
    const { title, status = "backlog", assignee, dueDate } = req.body || {};
    if (!title) return res.status(400).json({ error: "title required" });
    const Task = getTaskModel();
    if (Task) {
      const created = await Task.create({ title, status, assignee, dueDate });
      return res.status(201).json({ task: created });
    }
    const task: TaskDoc = {
      _id: String(Date.now()),
      title,
      status,
      assignee,
      dueDate: dueDate ? new Date(dueDate) : null,
      createdBy: undefined,
    } as any;
    memTasks.unshift(task);
    res.status(201).json({ task });
  } catch (e) {
    res.status(500).json({ error: "Failed to create task" });
  }
};

export const updateTask: RequestHandler = async (req, res) => {
  try {
    const id = req.params.id;
    const patch = req.body || {};
    const Task = getTaskModel();
    if (Task) {
      const updated = await Task.findByIdAndUpdate(id, patch, { new: true });
      return res.json({ task: updated });
    }
    const idx = memTasks.findIndex((t) => String(t._id) === String(id));
    if (idx === -1) return res.status(404).json({ error: "Task not found" });
    memTasks[idx] = { ...memTasks[idx], ...patch } as any;
    res.json({ task: memTasks[idx] });
  } catch (e) {
    res.status(500).json({ error: "Failed to update task" });
  }
};
