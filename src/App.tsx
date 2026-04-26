import { useState, useEffect } from "react";
import { HashRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Briefcase, 
  Target, 
  CheckSquare, 
  FileText, 
  Settings as SettingsIcon, 
  Bell, 
  Search,
  ChevronRight,
  Shield,
  Zap,
  Menu,
  Sun,
  Moon,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "./service";
import { DB } from "./types";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Goals from "./pages/Goals";
import Tasks from "./pages/Tasks";
import Documentation from "./pages/Documentation";
import SetupWizard from "./pages/SetupWizard";
import Settings from "./pages/Settings";
import { cn } from "./lib/utils";
import { getTaskUrgency, sendSystemNotification } from "./lib/notifications";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", ar: "لوحة التحكم", icon: LayoutDashboard, path: "/" },
  { id: "projects", label: "Projects", ar: "المشاريع", icon: Briefcase, path: "/projects" },
  { id: "goals", label: "Goals", ar: "الأهداف", icon: Target, path: "/goals" },
  { id: "tasks", label: "Tasks (Jira)", ar: "المهام (جيرا)", icon: CheckSquare, path: "/tasks" },
  { id: "documentation", label: "Repository", ar: "المستودع", icon: FileText, path: "/docs" },
  { id: "settings", label: "Settings", ar: "الإعدادات", icon: SettingsIcon, path: "/settings" },
];

function AppContent() {
  const [db, setDb] = useState<DB | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<"en" | "ar">("en");
  const location = useLocation();

  useEffect(() => {
    fetchData();
    const savedTheme = localStorage.getItem("theme") as "dark" | "light";
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("light", savedTheme === "light");
    }
    const savedLang = localStorage.getItem("lang") as "en" | "ar";
    if (savedLang) {
      setLang(savedLang);
      document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
    }
  }, []);

  const fetchData = async () => {
    const data = await api.getDB();
    setDb(data);
    checkUrgentTasks(data);
  };

  const checkUrgentTasks = (data: DB) => {
    if (!data || !data.tasks) return;
    const urgentTasks = data.tasks.filter(t => getTaskUrgency(t) !== "normal");
    if (urgentTasks.length > 0) {
      const overdue = urgentTasks.filter(t => getTaskUrgency(t) === "overdue").length;
      const urgent = urgentTasks.length - overdue;
      
      let message = "";
      if (overdue > 0) message += `${overdue} tasks are overdue. `;
      if (urgent > 0) message += `${urgent} tasks are approaching deadline.`;

      sendSystemNotification("Security Task Alert", message);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.classList.toggle("light", newTheme === "light");
    localStorage.setItem("theme", newTheme);
  };

  const toggleLang = () => {
    const newLang = lang === "en" ? "ar" : "en";
    setLang(newLang);
    document.documentElement.dir = newLang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("lang", newLang);
  };

  if (!db) return (
    <div className="h-screen w-full flex items-center justify-center bg-[#0A0C10]">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="text-accent-blue"
      >
        <Zap size={40} />
      </motion.div>
    </div>
  );

  return (
    <div className={cn("min-h-screen flex selection:bg-accent-blue/30 overflow-hidden", lang === "ar" && "font-['Cairo']")}>
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="glass-sidebar sticky top-0 h-screen z-50 flex flex-col pt-8 shrink-0 overflow-hidden"
      >
        <div className="px-6 mb-12 flex items-center gap-4">
          <div className="w-10 h-10 bg-accent-blue rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Shield className="text-white" size={24} />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <h1 className="text-sm font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  {lang === "ar" ? "نظام إدارة الأهداف" : (db.settings?.platformName || "Goals Management")}
                </h1>
                <p className="text-[10px] font-bold text-accent-blue uppercase tracking-widest mt-0.5">{db.settings?.platformVersion || "Platform v4.0"}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link 
                key={item.id}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 relative group",
                  isActive 
                    ? "text-white" 
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
                )}
              >
                <Icon size={20} className={cn("transition-transform group-hover:scale-110 shrink-0", isActive && "text-white")} />
                {sidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-bold text-sm overflow-hidden whitespace-nowrap"
                  >
                    {lang === "ar" ? item.ar : item.label}
                  </motion.span>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="nav-glow"
                    className="absolute inset-0 bg-accent-blue rounded-xl -z-10 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--glass-border)] space-y-2 mt-auto">
          <button 
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--text-secondary)] hover:bg-white/5 transition-all"
          >
            {theme === "dark" ? <Sun size={20} className="shrink-0" /> : <Moon size={20} className="shrink-0" />}
            {sidebarOpen && <span className="text-xs font-bold uppercase tracking-widest">{lang === "en" ? "Theme" : "السمة"}</span>}
          </button>
          
          <button 
            onClick={toggleLang}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--text-secondary)] hover:bg-white/5 transition-all"
          >
            <Globe size={20} className="shrink-0" />
            {sidebarOpen && <span className="text-xs font-bold uppercase tracking-widest">{lang === "en" ? "Language" : "اللغة"}</span>}
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 min-w-0 flex flex-col relative">
        {/* Header */}
        <header className="glass-header sticky top-0 z-40 h-20 flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-6 flex-1">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-white/5 text-[var(--text-secondary)] transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="relative max-w-md w-full hidden md:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" size={18} />
              <input 
                type="text" 
                placeholder={lang === "en" ? "Search infrastructure..." : "بحث في البنية التحتية..."} 
                className="w-full pl-12 pr-4 py-3 bg-white/5 rounded-xl text-xs border-none focus:ring-1 focus:ring-accent-blue/50 text-[var(--text-primary)] font-bold transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2.5 rounded-xl hover:bg-white/5 text-[var(--text-secondary)] relative group">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-accent-blue rounded-full shadow-[0_0_8px_rgba(59,130,246,1)]" />
            </button>
            <div className="h-8 w-px bg-[var(--glass-border)]" />
            <div className="flex items-center gap-4 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[var(--text-primary)] leading-none uppercase tracking-wide">{db.settings?.userName || "Hadi Al-Shurem"}</p>
                <p className="text-[10px] font-bold text-accent-blue uppercase mt-1 tracking-tighter italic opacity-80">{db.settings?.userRole || "Security Control"}</p>
              </div>
              <div className="h-10 w-10 bg-accent-blue/10 rounded-xl flex items-center justify-center p-0.5 border border-white/10 overflow-hidden">
                 <img 
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Hadi" 
                  alt="Avatar" 
                  className="rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <div className="flex-1 overflow-y-auto technical-grid">
           <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="p-10"
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard db={db} lang={lang} />} />
                <Route path="/projects" element={<Projects db={db} refreshData={fetchData} lang={lang} />} />
                <Route path="/goals" element={<Goals db={db} refreshData={fetchData} lang={lang} />} />
                <Route path="/tasks" element={<Tasks db={db} refreshData={fetchData} lang={lang} />} />
                <Route path="/docs" element={<Documentation db={db} lang={lang} />} />
                <Route path="/settings" element={<Settings db={db} refreshData={fetchData} lang={lang} />} />
                <Route path="/setup" element={<SetupWizard lang={lang} />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
