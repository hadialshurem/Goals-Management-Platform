import { useState } from "react";
import { DB, Task, TaskStatus, TaskPriority } from "../types";
import { 
  Plus, 
  Search, 
  ExternalLink,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Hash,
  Filter,
  Activity as ActivityIcon,
  User,
  Flag,
  Play,
  Square,
  Timer,
  ChevronDown,
  ChevronUp,
  History,
  Trash2
} from "lucide-react";
import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../service";
import { cn } from "../lib/utils";
import { getTaskUrgency } from "../lib/notifications";

interface TasksProps {
  db: DB;
  refreshData: () => void;
  lang: "en" | "ar";
}

export default function Tasks({ db, refreshData, lang }: TasksProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "All">("All");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "All">("All");
  const isAr = lang === "ar";

  const filteredTasks = (db.tasks || []).filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(filter.toLowerCase()) || 
                          t.jiraId.toLowerCase().includes(filter.toLowerCase()) ||
                          t.assignedTo.toLowerCase().includes(filter.toLowerCase());
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const t = {
    title: { en: "Task Execution", ar: "تنفيذ المهام" },
    search: { en: "Search by Description, Jira ID, or Assignee...", ar: "البحث بالوصف أو معرف جيرا أو المكلف..." },
    create: { en: "Add Task", ar: "إضافة مهمة" },
    all: { en: "All States", ar: "جميع الحالات" },
    done: { en: "Resolved", ar: "تم الحل" },
    progress: { en: "Active", ar: "نشط" },
    delayed: { en: "Overdue", ar: "متأخر" },
    open: { en: "Backlog", ar: "قائمة الانتظار" },
    allPriority: { en: "All Priorities", ar: "جميع الأولويات" },
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case "Done": return <CheckCircle2 className="text-success-green glow-text" size={18} />;
      case "In Progress": return <ActivityIcon size={18} className="text-accent-blue animate-pulse" />;
      case "Delayed": return <Clock className="text-danger-red" size={18} />;
      default: return <AlertCircle className="text-slate-600" size={18} />;
    }
  };

  return (
    <div className={cn("space-y-8 pb-20", isAr && "font-['Cairo']")}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
           <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] uppercase">
            {t.title[lang]}
          </h2>
          <p className="text-[10px] font-bold text-accent-blue uppercase tracking-[0.2em] mt-1">Jira Integrated Lifecycle Management</p>
        </div>
      </div>

      <div className="flex flex-col xl:flex-row items-center justify-between gap-6 glass-card p-4 border-white/5 bg-white/5">
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto flex-1">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder={t.search[lang]} 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border-none rounded-xl text-xs focus:ring-1 focus:ring-accent-blue text-white transition-all placeholder:text-slate-600 outline-none font-bold"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 bg-black/20 rounded-xl border border-white/5">
             <Filter size={14} className="text-slate-500 shrink-0" />
             <select 
               className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-slate-400 focus:ring-0 cursor-pointer outline-none"
               value={statusFilter}
               onChange={(e) => setStatusFilter(e.target.value as any)}
             >
               <option value="All" className="bg-slate-900">{t.all[lang]}</option>
               <option value="Open" className="bg-slate-900">{t.open[lang]}</option>
               <option value="In Progress" className="bg-slate-900">{t.progress[lang]}</option>
               <option value="Done" className="bg-slate-900">{t.done[lang]}</option>
               <option value="Delayed" className="bg-slate-900">{t.delayed[lang]}</option>
             </select>
          </div>

          <div className="flex items-center gap-3 px-4 py-2 bg-black/20 rounded-xl border border-white/5">
             <Flag size={14} className="text-slate-500 shrink-0" />
             <select 
               className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-slate-400 focus:ring-0 cursor-pointer outline-none"
               value={priorityFilter}
               onChange={(e) => setPriorityFilter(e.target.value as any)}
             >
               <option value="All" className="bg-slate-900">{t.allPriority[lang]}</option>
               <option value="Critical" className="bg-slate-900">Critical</option>
               <option value="High" className="bg-slate-900">High</option>
               <option value="Medium" className="bg-slate-900">Medium</option>
               <option value="Low" className="bg-slate-900">Low</option>
             </select>
          </div>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-8 py-3 bg-white/5 text-white rounded-xl text-xs font-bold w-full xl:w-auto border border-white/10 hover:bg-white/10 transition-all font-mono uppercase tracking-widest"
        >
          <Plus size={18} className="text-accent-blue" />
          {t.create[lang]}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task, i) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                db={db} 
                refreshData={refreshData} 
                getStatusIcon={getStatusIcon} 
                index={i} 
                lang={lang} 
                onEdit={() => {
                  setEditingTask(task);
                  setIsModalOpen(true);
                }}
              />
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card py-24 flex flex-col items-center justify-center text-center bg-transparent border-dashed border-white/10"
            >
              <div className="w-20 h-20 bg-white/2 rounded-full flex items-center justify-center text-slate-800 mb-6 border border-white/5">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-xl font-bold text-white">{isAr ? "لا توجد مهام" : "Execution Stack Empty"}</h3>
              <p className="text-xs text-slate-500 mt-2 max-w-xs font-medium uppercase tracking-widest leading-loose">Check synchronization logs or adjust filter parameters.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isModalOpen && (
        <CreateTaskModal 
          lang={lang}
          task={editingTask}
          onClose={() => {
            setIsModalOpen(false);
            setEditingTask(null);
          }} 
          goals={db.goals}
          onSave={async (t) => {
            if (editingTask) {
              const updatedTasks = db.tasks.map(item => item.id === editingTask.id ? { ...item, ...t } : item);
              await api.saveDB({ ...db, tasks: updatedTasks });
            } else {
              await api.addTask(t);
            }
            refreshData();
            setIsModalOpen(false);
            setEditingTask(null);
          }} 
        />
      )}
    </div>
  );
}

function TaskItem({ task, db, refreshData, getStatusIcon, index, lang, onEdit }: { task: Task, db: DB, refreshData: () => void, getStatusIcon: any, index: number, lang: "en" | "ar", onEdit: () => void }) {
  const goal = (db?.goals || []).find(g => g.id === task.goalId);
  const isAr = lang === "ar";
  const urgency = getTaskUrgency(task);

  const [elapsed, setElapsed] = useState(task.timeSpent || 0);
  const [showHistory, setShowHistory] = useState(false);
  const isRunning = !!task.timerStartedAt;

  useEffect(() => {
    let interval: any;
    if (isRunning && task.timerStartedAt) {
      interval = setInterval(() => {
        const now = new Date().getTime();
        const start = new Date(task.timerStartedAt!).getTime();
        const diff = Math.floor((now - start) / 1000);
        setElapsed((task.timeSpent || 0) + diff);
      }, 1000);
    } else {
      setElapsed(task.timeSpent || 0);
    }
    return () => clearInterval(interval);
  }, [isRunning, task.timeSpent, task.timerStartedAt]);

  const handleToggleTimer = async () => {
    if (isRunning) {
      const startTime = task.timerStartedAt!;
      const currentNow = new Date().toISOString();
      const startMs = new Date(startTime).getTime();
      const endMs = new Date(currentNow).getTime();
      const durationSeconds = Math.floor((endMs - startMs) / 1000);
      
      const newEntry = {
        id: `log-${Date.now()}`,
        startTime,
        endTime: currentNow,
        duration: durationSeconds
      };

      const updatedLogs = [...(task.timeLogs || []), newEntry];

      await api.updateTask(task.id, {
        timeSpent: (task.timeSpent || 0) + durationSeconds,
        timerStartedAt: null,
        timeLogs: updatedLogs
      });
    } else {
      await api.updateTask(task.id, {
        timerStartedAt: new Date().toISOString()
      });
    }
    refreshData();
  };

  const handleDeleteLog = async (logId: string) => {
    const logToDelete = task.timeLogs?.find(l => l.id === logId);
    if (!logToDelete) return;

    const updatedLogs = task.timeLogs?.filter(l => l.id !== logId) || [];
    await api.updateTask(task.id, {
      timeSpent: Math.max(0, (task.timeSpent || 0) - logToDelete.duration),
      timeLogs: updatedLogs
    });
    refreshData();
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const priorityStyles: Record<TaskPriority, string> = {
    "Critical": "text-danger-red bg-danger-red/10 border-danger-red/20",
    "High": "text-warning-amber bg-warning-amber/10 border-warning-amber/20",
    "Medium": "text-accent-blue bg-accent-blue/10 border-accent-blue/20",
    "Low": "text-slate-500 bg-white/5 border-white/10"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, type: "spring", stiffness: 100 }}
      className={cn(
        "flex flex-col gap-1 transition-all duration-500",
        isRunning && "z-10 scale-[1.01]"
      )}
    >
      <div className={cn(
        "glass-card p-6 border-white/5 flex items-center gap-8 group transition-all duration-300 relative overflow-hidden",
        isRunning ? "border-accent-blue/40 shadow-[0_0_20px_rgba(59,130,246,0.15)] ring-1 ring-accent-blue/30" : "hover:border-accent-blue/40"
      )}>
        {isRunning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.3, 0.6, 0.3] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-accent-blue/5 pointer-events-none"
          />
        )}
        
        <div className="flex-1 flex items-center gap-10 relative">
          <div className="flex items-center gap-5 min-w-[280px]">
            <div className="shrink-0 scale-125 group-hover:scale-150 transition-transform duration-500 relative">
              {getStatusIcon(task.status)}
              {urgency !== "normal" && (
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className={cn(
                    "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900",
                    urgency === "overdue" ? "bg-danger-red shadow-[0_0_8px_rgba(239,68,68,0.8)]" : "bg-warning-amber shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                  )} 
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h4 className={cn(
                  "font-bold transition-colors text-md tracking-tight",
                  isRunning ? "text-accent-blue" : "text-white group-hover:text-accent-blue"
                )}>
                  {task.title}
                </h4>
                {isRunning && (
                  <motion.span 
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-[8px] font-black uppercase px-1.5 py-0.5 rounded bg-accent-blue text-white flex items-center gap-1 shadow-sm shadow-accent-blue/20"
                  >
                    <ActivityIcon size={8} className="animate-pulse" />
                    {isAr ? "مباشر" : "LIVE"}
                  </motion.span>
                )}
                <span className={cn("text-[8px] font-black uppercase px-1.5 py-0.5 rounded border", priorityStyles[task.priority])}>
                  {task.priority}
                </span>
                {urgency !== "normal" && (
                  <span className={cn(
                    "text-[8px] font-black uppercase px-1.5 py-0.5 rounded border flex items-center gap-1",
                    urgency === "overdue" ? "text-danger-red border-danger-red/20 bg-danger-red/10" : "text-warning-amber border-warning-amber/20 bg-warning-amber/10"
                  )}>
                    <AlertCircle size={8} />
                    {urgency === "overdue" ? (isAr ? "متأخر" : "Overdue") : (isAr ? "قريب" : "Due Soon")}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">{goal?.name || "Global"}</span>
                <span className="w-1 h-1 bg-white/10 rounded-full" />
                <span className="text-[10px] font-bold text-slate-500 italic opacity-60">{goal?.system}</span>
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-6 shrink-0">
            <div className={cn(
              "flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border transition-colors",
              isRunning ? "border-accent-blue/30 bg-accent-blue/5" : "border-white/5 group-hover:border-accent-blue/20"
            )}>
              <Hash size={12} className={cn(isRunning ? "text-accent-blue" : "text-accent-blue/60 group-hover:text-accent-blue")} />
              <span className={cn("text-[11px] font-mono font-bold transition-colors", isRunning ? "text-white" : "text-slate-400 group-hover:text-white")}>{task.jiraId}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-accent-blue/10 flex items-center justify-center border border-white/5">
                <User size={14} className="text-slate-500" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{task.assignedTo}</span>
            </div>
          </div>

          <div className="hidden xl:block ml-auto text-right min-w-[120px]">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 mb-2">
                <button 
                  onClick={handleToggleTimer}
                  className={cn(
                    "p-1.5 rounded-lg transition-all border",
                    isRunning 
                      ? "bg-danger-red/10 border-danger-red/30 text-danger-red hover:bg-danger-red/20 animate-pulse" 
                      : "bg-success-green/10 border-success-green/30 text-success-green hover:bg-success-green/20"
                  )}
                >
                  {isRunning ? <Square size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                </button>
                <div className="flex flex-col items-start leading-none">
                  <p className={cn("text-[8px] font-black uppercase tracking-tighter mb-0.5", isRunning ? "text-accent-blue" : "text-slate-600")}>
                    {isRunning ? (isAr ? "جاري التسجيل..." : "RECORDING...") : (isAr ? "الوقت المستغرق" : "TIME LOGGED")}
                  </p>
                  <p className={cn("text-xs font-mono font-bold", isRunning ? "text-white scale-110 origin-left transition-transform" : "text-slate-400")}>
                    {formatTime(elapsed)}
                  </p>
                </div>
              </div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none font-mono mb-1">{isAr ? "تاريخ الاستحقاق" : "SLA DEADLINE"}</p>
              <p className="text-xs font-bold text-slate-400 font-mono italic">{task.dueDate}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 border-l border-white/5 pl-8 relative">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={cn(
              "p-3 rounded-xl transition-all border relative",
              showHistory ? "bg-accent-blue/20 text-accent-blue border-accent-blue/30" : "bg-white/2 text-slate-600 border-white/5 hover:text-white"
            )}
            title={isAr ? "سجل الوقت" : "Time History"}
          >
            <History size={18} />
            {task.timeLogs && task.timeLogs.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent-blue text-white text-[8px] font-black rounded-full flex items-center justify-center border border-slate-900 shadow-sm shadow-accent-blue/40">
                {task.timeLogs.length}
              </span>
            )}
          </button>
          <a 
            href={`https://jira.company.com/browse/${task.jiraId}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-3 bg-white/2 text-slate-600 hover:text-accent-blue hover:bg-accent-blue/10 rounded-xl transition-all border border-white/5"
          >
            <ExternalLink size={18} />
          </a>
          <button 
            onClick={onEdit}
            className="p-3 text-slate-700 hover:text-white transition-colors"
          >
            <MoreVertical size={20} />
          </button>
        </div>

        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/0 via-accent-blue/5 to-accent-blue/0 opacity-0 group-hover:translate-x-full transition-all duration-1000 pointer-events-none" />
      </div>

      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card mt-1 mb-4 p-6 border-white/5 bg-black/40 shadow-inner">
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-accent-blue/10 rounded-xl border border-accent-blue/20">
                    <History size={16} className="text-accent-blue" />
                  </div>
                  <div className="flex flex-col">
                    <h5 className="text-[11px] font-black uppercase tracking-[0.2em] text-white leading-tight">
                      {isAr ? "سجل تتبع الوقت المستمر" : "Continuous Time Tracking Audit"}
                    </h5>
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mt-1">
                      {isAr ? "تاريخ جلسات العمل المفصلة" : "Detailed breakdown of operational sessions"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[9px] font-black text-slate-600 uppercase mb-0.5">{isAr ? "إجمالي الوقت المستثمر" : "TOTAL INVESTED TIME"}</span>
                  <span className="text-lg font-mono font-bold text-accent-blue drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">{formatTime(task.timeSpent || 0)}</span>
                </div>
              </div>

              {task.timeLogs && task.timeLogs.length > 0 ? (
                <div className="space-y-3">
                  {[...task.timeLogs].reverse().map((log, i) => (
                    <motion.div 
                      key={log.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-4 bg-white/[0.03] rounded-xl border border-white/5 hover:border-white/10 hover:bg-white/[0.05] transition-all group/log"
                    >
                      <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-blue/40 group-hover/log:bg-accent-blue transition-colors" />
                          <div className="flex flex-col">
                            <span className="text-[8px] font-black text-slate-600 uppercase mb-1">{isAr ? "توقيت الجلسة" : "SESSION WINDOW"}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-[11px] font-bold text-slate-300 font-mono">
                                {new Date(log.startTime).toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                              <ChevronDown size={10} className={cn("text-slate-700 -rotate-90", isAr && "rotate-90")} />
                              <span className="text-[11px] font-bold text-slate-400 font-mono">
                                {log.endTime ? new Date(log.endTime).toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '---'}
                              </span>
                            </div>
                            <span className="text-[9px] font-bold text-slate-600 italic mt-1 pb-0.5">
                              {new Date(log.startTime).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-8">
                        <div className="flex flex-col items-end">
                          <span className="text-[8px] font-black text-slate-600 uppercase mb-1">{isAr ? "المدة الصافية" : "NET DURATION"}</span>
                          <span className="text-sm font-bold text-white font-mono bg-white/5 px-2 py-0.5 rounded border border-white/5 group-hover/log:border-success-green/30 group-hover/log:text-success-green transition-all">
                            {formatTime(log.duration)}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-2.5 text-slate-700 hover:text-danger-red hover:bg-danger-red/10 rounded-lg transition-all opacity-0 group-hover/log:opacity-100"
                          title={isAr ? "حذف" : "Delete Log"}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center bg-white/[0.02] rounded-2xl border border-dashed border-white/10">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                    <History size={20} className="text-slate-800" />
                  </div>
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{isAr ? "لا توجد سجلات تحليلية بعد" : "No analytical sessions logs recorded"}</p>
                  <p className="text-[9px] font-bold text-slate-700 mt-1 uppercase">{isAr ? "ابدأ المؤقت لتتبع العمل" : "Initiate timer to begin audit trail"}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CreateTaskModal({ onClose, onSave, goals, lang, task }: { onClose: () => void, onSave: (t: any) => void, goals: any[], lang: "en" | "ar", task?: Task | null }) {
  const [formData, setFormData] = useState({
    title: task?.title || "",
    goalId: task?.goalId || goals[0]?.id || "",
    jiraId: task?.jiraId || "SEC-",
    status: task?.status || "Open" as TaskStatus,
    priority: task?.priority || "Medium" as TaskPriority,
    assignedTo: task?.assignedTo || "Hadi Al-Shurem",
    dueDate: task?.dueDate || ""
  });

  const isAr = lang === "ar";

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-card bg-slate-900/90 w-full max-w-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden border-white/5"
      >
        <div className="p-10">
          <div className="flex justify-between items-center mb-10 text-white">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tighter">
                {task ? (isAr ? "تعديل مهمة جيرا" : "Edit Jira Task") : (isAr ? "تسجيل مهمة جيرا" : "Deploy Jira Task")}
              </h2>
              <p className="text-[10px] text-accent-blue uppercase tracking-[0.3em] font-bold mt-2">
                {task ? (isAr ? "تحديث تعليمات العمل" : "Update Instruction Unit") : (isAr ? "إعداد مهمة جديدة" : "Instructional Unit Deployment")}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
              <Plus size={20} className="rotate-45 text-slate-500" />
            </button>
          </div>
          
          <div className="space-y-8">
            <div>
              <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "وصف المهمة" : "Operational Instruction"}</label>
              <input 
                type="text" 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold" 
                placeholder={isAr ? "ما العمل المطلوب؟" : "Describe the objective..."}
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "سياق الهدف" : "Metric Parent"}</label>
                <select 
                  value={formData.goalId}
                  onChange={e => setFormData({...formData, goalId: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {goals.map(g => <option key={g.id} value={g.id} className="bg-slate-900">{g.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "معرف جيرا" : "Global Jira ID"}</label>
                <input 
                  type="text" 
                  value={formData.jiraId}
                  onChange={e => setFormData({...formData, jiraId: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold font-mono" 
                  placeholder="SEC-XXXX"
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "المكلف به" : "Operational Lead"}</label>
                <input 
                  type="text" 
                  value={formData.assignedTo}
                  onChange={e => setFormData({...formData, assignedTo: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold" 
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "الأولوية" : "Mission Priority"}</label>
                <select 
                  value={formData.priority}
                  onChange={e => setFormData({...formData, priority: e.target.value as TaskPriority})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {["Low", "Medium", "High", "Critical"].map(p => <option key={p} value={p} className="bg-slate-900">{p}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "الحالة" : "Flow State"}</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as TaskStatus})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {["Open", "In Progress", "Done", "Delayed"].map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "تاريخ الاستحقاق" : "SLA Expiry"}</label>
                <input 
                  type="date" 
                  value={formData.dueDate}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold font-mono"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-black/40 px-10 py-8 flex justify-end gap-6 border-t border-white/5">
          <button onClick={onClose} className="font-bold text-slate-600 hover:text-white transition-colors text-[10px] uppercase tracking-widest">{isAr ? "إلغاء الأمر" : "Cancel Deployment"}</button>
          <button 
            disabled={!formData.title || !formData.jiraId}
            onClick={() => onSave(formData)}
            className="px-10 py-3 bg-accent-blue text-white rounded-xl font-black shadow-lg shadow-accent-blue/10 hover:bg-blue-600 disabled:opacity-50 transition-all text-[10px] uppercase tracking-widest"
          >
             {task ? (isAr ? "حفظ التعديلات" : "Save Task") : (isAr ? "نشر المهمة" : "Initialize Task")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
