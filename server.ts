import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const isESM = typeof import.meta !== 'undefined' && typeof (import.meta as any).url === 'string';
const currentDir = typeof __dirname !== 'undefined' 
  ? __dirname 
  : (isESM ? path.dirname(fileURLToPath((import.meta as any).url)) : process.cwd());

const DB_FILE = process.env.DB_PATH || path.join(currentDir, "db.json");

// Initial data if db.json doesn't exist
const INITIAL_DATA = {
  projects: [
    {
      id: "p_admin",
      name: "إدارة العمليات الإدارية",
      system: "Administration",
      owner: "Hadi Al-Shurem",
      startDate: "2024-01-01",
      endDate: "2024-12-31",
      status: "In Progress",
      progress: 0
    }
  ],
  goals: [
    {
      id: "g1",
      name: "نسبة تنظيم المهام والاجتماعات الواردة الى مكتب مدير عام الادارة.",
      system: "Administration",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g2",
      name: "نسبة الاجتماعات التي لم تبدأ خلال الوقت المحدد",
      system: "Administration",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 0,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g3",
      name: "نسبة الالتزام بالقيام بعمليات الدعم - تصوير ، نسخ",
      system: "Administration",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g4",
      name: "نسبة المعاملات المنجزة خلال يوم عمل",
      system: "Administration",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    },
    {
      id: "g5",
      name: "نسبة انهاء تقارير السلفة وفق الوقت المحدد",
      system: "Administration",
      projectId: "p_admin",
      kpi: "Percentage",
      target: 100,
      owner: "Hadi Al-Shurem",
      deadline: "2024-12-31",
      status: "Active"
    }
  ],
  tasks: [],
  documents: [],
  settings: {
    platformName: "Goals Management",
    platformVersion: "Platform v4.0",
    userName: "Hadi Al-Shurem",
    userRole: "Director General Office",
    checklist: [
      "مراجعة المهام اليومية",
      "تنسيق المواعيد والاجتماعات",
      "متابعة تقارير السلفة",
      "التحقق من جودة الدعم الفني"
    ]
  }
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2));
      return INITIAL_DATA;
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(data);
    
    // Merge with INITIAL_DATA to ensure all properties exist
    return {
      projects: parsed.projects || INITIAL_DATA.projects,
      goals: parsed.goals || INITIAL_DATA.goals,
      tasks: parsed.tasks || INITIAL_DATA.tasks,
      documents: parsed.documents || INITIAL_DATA.documents,
      settings: parsed.settings || INITIAL_DATA.settings
    };
  } catch (err) {
    console.error("Error reading DB:", err);
    return INITIAL_DATA;
  }
}

function writeDB(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/db", (req, res) => {
    res.json(readDB());
  });

  app.post("/api/db", (req, res) => {
    writeDB(req.body);
    res.json({ success: true });
  });

  // Example individual updates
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
    const index = db.tasks.findIndex((t: any) => t.id === id);
    if (index !== -1) {
      db.tasks[index] = { ...db.tasks[index], ...req.body };
      writeDB(db);
      res.json(db.tasks[index]);
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(currentDir, "../dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
