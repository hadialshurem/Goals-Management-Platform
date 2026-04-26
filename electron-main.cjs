const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

let mainWindow;

// ─── Database ─────────────────────────────────────────────────────────────────

const DB_FILE = path.join(app.getPath('userData'), 'db.json');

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
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), 'utf-8');
      return INITIAL_DATA;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      projects: parsed.projects || INITIAL_DATA.projects,
      goals: parsed.goals || INITIAL_DATA.goals,
      tasks: parsed.tasks || INITIAL_DATA.tasks,
      documents: parsed.documents || INITIAL_DATA.documents,
      settings: parsed.settings || INITIAL_DATA.settings
    };
  } catch (err) {
    console.error('DB read error:', err);
    return INITIAL_DATA;
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('DB write error:', err);
  }
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────

ipcMain.handle('db:read', () => readDB());

ipcMain.handle('db:write', (_event, data) => {
  writeDB(data);
  return { success: true };
});

ipcMain.handle('db:addProject', (_event, project) => {
  const db = readDB();
  const newItem = { id: `p${Date.now()}`, ...project };
  db.projects.push(newItem);
  writeDB(db);
  return newItem;
});

ipcMain.handle('db:addGoal', (_event, goal) => {
  const db = readDB();
  const newItem = { id: `g${Date.now()}`, ...goal };
  db.goals.push(newItem);
  writeDB(db);
  return newItem;
});

ipcMain.handle('db:addTask', (_event, task) => {
  const db = readDB();
  const newItem = { id: `t${Date.now()}`, ...task, timeSpent: 0, timerStartedAt: null, timeLogs: [] };
  db.tasks.push(newItem);
  writeDB(db);
  return newItem;
});

ipcMain.handle('db:updateTask', (_event, id, updates) => {
  const db = readDB();
  const index = db.tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    db.tasks[index] = { ...db.tasks[index], ...updates };
    writeDB(db);
    return db.tasks[index];
  }
  return null;
});

// ─── Window ────────────────────────────────────────────────────────────────────

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Goals Management Platform',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      webSecurity: false, // Fix for CORS issues when loading ES modules over file:// protocol
    },
  });

  if (app.isPackaged) {
    mainWindow.loadURL(pathToFileURL(path.join(__dirname, 'dist', 'index.html')).toString());
  } else {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => { mainWindow = null; });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});
