export type ProjectStatus = "Not Started" | "In Progress" | "At Risk" | "Delayed" | "Completed";
export type TaskStatus = "Open" | "In Progress" | "Done" | "Delayed";
export type GoalStatus = "Active" | "Completed" | "On Hold";
export type SystemType = "Firewall" | "F5" | "Endpoint" | "Akamai" | "Segmentation" | "Administration";

export interface Project {
  id: string;
  name: string;
  system: SystemType;
  owner: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  progress: number;
}

export interface Goal {
  id: string;
  name: string;
  system: SystemType;
  projectId?: string;
  kpi: string;
  target: number;
  owner: string;
  deadline: string;
  status: GoalStatus;
}

export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

export interface TimeEntry {
  id: string;
  startTime: string; // ISO timestamp
  endTime?: string | null; // ISO timestamp
  duration: number; // seconds
}

export interface Task {
  id: string;
  goalId: string;
  jiraId: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: string;
  dueDate: string;
  timeSpent: number; // in seconds
  timerStartedAt?: string | null; // ISO timestamp
  timeLogs?: TimeEntry[];
}

export interface Document {
  id: string;
  title: string;
  linkedEntityId: string;
  linkedEntityType: "project" | "goal";
  date: string;
  filePath?: string;
}

export interface AppSettings {
  platformName: string;
  platformVersion: string;
  userName: string;
  userRole: string;
  checklist: string[];
}

export interface DB {
  projects: Project[];
  goals: Goal[];
  tasks: Task[];
  documents: Document[];
  settings: AppSettings;
}
