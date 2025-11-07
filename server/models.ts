import mongoose, { Schema, model, models } from "mongoose";

export async function connectMongoIfAvailable() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("[DB] MONGODB_URI not set. Using in-memory stores.");
    return null;
  }
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  try {
    await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
    console.log("[DB] Connected to MongoDB");
    return mongoose.connection;
  } catch (e) {
    console.error("[DB] Failed to connect to MongoDB:", e);
    return null;
  }
}

export type UserDoc = {
  _id: any;
  provider: "google" | "linkedin";
  providerId: string;
  name: string;
  email: string;
  avatar?: string;
};

const UserSchema = new Schema<UserDoc>(
  {
    provider: { type: String, required: true },
    providerId: { type: String, required: true, index: true },
    name: { type: String, default: "" },
    email: { type: String, default: "", index: true },
    avatar: { type: String },
  },
  { timestamps: true },
);

export function getUserModel() {
  if (mongoose.connection.readyState !== 1) return null as any;
  return (models.User as mongoose.Model<UserDoc>) || model<UserDoc>("User", UserSchema);
}

export type TaskStatus = "backlog" | "in_progress" | "review" | "done";
export type TaskDoc = {
  _id: any;
  title: string;
  status: TaskStatus;
  assignee?: string;
  createdBy?: any;
  dueDate?: Date | null;
};

const TaskSchema = new Schema<TaskDoc>(
  {
    title: { type: String, required: true },
    status: { type: String, default: "backlog" },
    assignee: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    dueDate: { type: Date },
  },
  { timestamps: true },
);

export function getTaskModel() {
  if (mongoose.connection.readyState !== 1) return null as any;
  return (models.Task as mongoose.Model<TaskDoc>) || model<TaskDoc>("Task", TaskSchema);
}

export type JobDoc = {
  _id: any;
  title: string;
  budget: number;
  description: string;
  skills: string[];
  createdBy?: any;
};

const JobSchema = new Schema<JobDoc>(
  {
    title: { type: String, required: true },
    budget: { type: Number, required: true },
    description: { type: String, default: "" },
    skills: { type: [String], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export function getJobModel() {
  if (mongoose.connection.readyState !== 1) return null as any;
  return (models.Job as mongoose.Model<JobDoc>) || model<JobDoc>("Job", JobSchema);
}
