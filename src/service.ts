import { DB, Project, Goal, Task } from "./types";

// Detect if running inside Electron (packaged or dev with preload)
const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI;
const eAPI = isElectron ? (window as any).electronAPI : null;

export const api = {
  getDB: async (): Promise<DB> => {
    if (eAPI) return eAPI.getDB();
    const res = await fetch("/api/db");
    return res.json();
  },

  saveDB: async (db: DB): Promise<void> => {
    if (eAPI) { await eAPI.saveDB(db); return; }
    await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(db),
    });
  },

  addProject: async (project: Omit<Project, "id">): Promise<Project> => {
    if (eAPI) return eAPI.addProject(project);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    });
    return res.json();
  },

  addGoal: async (goal: Omit<Goal, "id">): Promise<Goal> => {
    if (eAPI) return eAPI.addGoal(goal);
    const res = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goal),
    });
    return res.json();
  },

  addTask: async (task: Omit<Task, "id">): Promise<Task> => {
    if (eAPI) return eAPI.addTask(task);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    return res.json();
  },

  updateTask: async (id: string, updates: Partial<Task>): Promise<Task> => {
    if (eAPI) return eAPI.updateTask(id, updates);
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    return res.json();
  },
};
