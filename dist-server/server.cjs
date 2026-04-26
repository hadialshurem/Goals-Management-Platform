var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_url = require("url");
var import_meta = {};
var isESM = typeof import_meta !== "undefined" && typeof import_meta.url === "string";
var currentDir = typeof __dirname !== "undefined" ? __dirname : isESM ? import_path.default.dirname((0, import_url.fileURLToPath)(import_meta.url)) : process.cwd();
var DB_FILE = process.env.DB_PATH || import_path.default.join(currentDir, "db.json");
var INITIAL_DATA = {
  projects: [
    {
      id: "p1",
      name: "Q2 Network Hardening",
      system: "Firewall",
      owner: "Hadi Al-Shurem",
      startDate: "2024-04-01",
      endDate: "2024-06-30",
      status: "In Progress",
      progress: 45
    },
    {
      id: "p_admin",
      name: "Admin Support Operations",
      system: "Firewall",
      owner: "Hadi Al-Shurem",
      startDate: "2024-04-01",
      endDate: "2024-12-31",
      status: "In Progress",
      progress: 65
    }
  ],
  goals: [
    {
      id: "g1",
      name: "Zero Trust Segmentation",
      system: "Segmentation",
      projectId: "p1",
      kpi: "Efficiency",
      target: 90,
      owner: "Hadi Al-Shurem",
      deadline: "2024-05-15",
      status: "Active"
    },
    {
      id: "g_adm_1",
      name: "\u062A\u0646\u0638\u064A\u0645 \u0627\u0644\u0645\u0647\u0627\u0645 \u0648\u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A \u0627\u0644\u0648\u0627\u0631\u062F\u0629",
      system: "Firewall",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 95,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g_adm_2",
      name: "\u0636\u0628\u0637 \u0648\u0642\u062A \u0628\u062F\u0621 \u0627\u0644\u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A",
      system: "Firewall",
      projectId: "p_admin",
      kpi: "Punctuality",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g_adm_3",
      name: "\u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645 \u0628\u0639\u0645\u0644\u064A\u0627\u062A \u0627\u0644\u062F\u0639\u0645 (\u062A\u0635\u0648\u064A\u0631\u060C \u0646\u0633\u062E)",
      system: "Firewall",
      projectId: "p_admin",
      kpi: "Compliance",
      target: 98,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g_adm_4",
      name: "\u0625\u0646\u062C\u0627\u0632 \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u062E\u0644\u0627\u0644 \u064A\u0648\u0645 \u0639\u0645\u0644",
      system: "Firewall",
      projectId: "p_admin",
      kpi: "Speed",
      target: 90,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g_adm_5",
      name: "\u0625\u0646\u0647\u0627\u0621 \u062A\u0642\u0627\u0631\u064A\u0631 \u0627\u0644\u0633\u0644\u0641\u0629 \u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0645\u062D\u062F\u062F",
      system: "Firewall",
      projectId: "p_admin",
      kpi: "Timeliness",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    }
  ],
  tasks: [
    {
      id: "t1",
      goalId: "g1",
      jiraId: "SEC-123",
      title: "Verify F5 Rules",
      status: "In Progress",
      priority: "High",
      assignedTo: "Hadi Al-Shurem",
      dueDate: "2024-05-01",
      timeSpent: 3600,
      timerStartedAt: null,
      timeLogs: []
    },
    {
      id: "t2",
      goalId: "g1",
      jiraId: "SEC-124",
      title: "Update Akamai Edge Configuration",
      status: "Done",
      priority: "Medium",
      assignedTo: "Hadi Al-Shurem",
      dueDate: "2024-04-20",
      timeSpent: 7200,
      timerStartedAt: null,
      timeLogs: []
    },
    {
      id: "t_adm_1",
      goalId: "g_adm_1",
      jiraId: "ADM-001",
      title: "\u062C\u062F\u0648\u0644\u0629 \u0627\u062C\u062A\u0645\u0627\u0639\u0627\u062A \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0627\u0644\u0642\u0627\u062F\u0645 \u0644\u0645\u0643\u062A\u0628 \u0627\u0644\u0645\u062F\u064A\u0631 \u0627\u0644\u0639\u0627\u0645",
      status: "Open",
      priority: "High",
      assignedTo: "Admin Office",
      dueDate: "2024-04-25",
      timeSpent: 0,
      timerStartedAt: null,
      timeLogs: []
    },
    {
      id: "t_adm_2",
      goalId: "g_adm_4",
      jiraId: "ADM-002",
      title: "\u0645\u0639\u0627\u0644\u062C\u0629 \u062D\u0632\u0645\u0629 \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0627\u0644\u0635\u0627\u062F\u0631\u0629",
      status: "In Progress",
      priority: "Medium",
      assignedTo: "Admin Support",
      dueDate: "2024-04-22",
      timeSpent: 0,
      timerStartedAt: null,
      timeLogs: []
    }
  ],
  documents: [
    {
      id: "d1",
      title: "Firewall Policy Guideline v1.2",
      linkedEntityId: "p1",
      linkedEntityType: "project",
      date: "2024-04-10"
    }
  ]
};
function readDB() {
  try {
    if (!import_fs.default.existsSync(DB_FILE)) {
      import_fs.default.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2));
      return INITIAL_DATA;
    }
    const data = import_fs.default.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return {
      projects: parsed.projects || INITIAL_DATA.projects,
      goals: parsed.goals || INITIAL_DATA.goals,
      tasks: parsed.tasks || INITIAL_DATA.tasks,
      documents: parsed.documents || INITIAL_DATA.documents
    };
  } catch (err) {
    console.error("Error reading DB:", err);
    return INITIAL_DATA;
  }
}
function writeDB(data) {
  import_fs.default.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.get("/api/db", (req, res) => {
    res.json(readDB());
  });
  app.post("/api/db", (req, res) => {
    writeDB(req.body);
    res.json({ success: true });
  });
  app.post("/api/projects", (req, res) => {
    const db = readDB();
    db.projects.push({ id: `p${Date.now()}`, ...req.body });
    writeDB(db);
    res.json(db.projects[db.projects.length - 1]);
  });
  app.post("/api/goals", (req, res) => {
    const db = readDB();
    db.goals.push({ id: `g${Date.now()}`, ...req.body });
    writeDB(db);
    res.json(db.goals[db.goals.length - 1]);
  });
  app.post("/api/tasks", (req, res) => {
    const db = readDB();
    const newTask = {
      id: `t${Date.now()}`,
      ...req.body,
      timeSpent: 0,
      timerStartedAt: null,
      timeLogs: []
    };
    db.tasks.push(newTask);
    writeDB(db);
    res.json(newTask);
  });
  app.patch("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    const db = readDB();
    const index = db.tasks.findIndex((t) => t.id === id);
    if (index !== -1) {
      db.tasks[index] = { ...db.tasks[index], ...req.body };
      writeDB(db);
      res.json(db.tasks[index]);
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(currentDir, "../dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
