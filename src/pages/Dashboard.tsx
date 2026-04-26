import { DB } from "../types";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  Briefcase, 
  Shield,
  Zap,
  Activity,
  Download
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

interface DashboardProps {
  db: DB;
  lang: "en" | "ar";
}

export default function Dashboard({ db, lang }: DashboardProps) {
  const isAr = lang === "ar";
  
  // Stats
  const totalTasks = db?.tasks?.length || 0;
  const closedTasks = (db?.tasks || []).filter(t => t.status === "Done").length;
  const delayedTasks = (db?.tasks || []).filter(t => t.status === "Delayed").length;
  const kpi = totalTasks > 0 ? (closedTasks / totalTasks) * 100 : 0;
  
  const totalProjects = db?.projects?.length || 0;
  const completedProjects = (db?.projects || []).filter(p => p.status === "Completed").length;
  const projectCompletion = totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0;

  // Area Chart Data (Trends)
  const timelineData = [
    { name: isAr ? "يناير" : "Jan", value: 45 },
    { name: isAr ? "فبراير" : "Feb", value: 52 },
    { name: isAr ? "مارس" : "Mar", value: 48 },
    { name: isAr ? "أبريل" : "Apr", value: kpi },
  ];

  // Pie Chart Data (Project Status)
  const statusData = [
    { name: isAr ? "منجز" : "Done", value: closedTasks, color: "#10B981" },
    { name: isAr ? "قيد التنفيذ" : "Running", value: (db?.tasks || []).filter(t => t.status === "In Progress").length, color: "#3B82F6" },
    { name: isAr ? "متأخر" : "Delayed", value: delayedTasks, color: "#EF4444" },
    { name: isAr ? "مفتوح" : "Open", value: (db?.tasks || []).filter(t => t.status === "Open").length, color: "#94a3b8" }
  ];

  // Radar Chart Data (Security Posture / System Coverage)
  const systems = ["Firewall", "F5", "Endpoint", "Akamai", "Segmentation"];
  const radarData = systems.map(sys => {
    const projectsInSys = (db?.projects || []).filter(p => p.system === sys).length;
    const tasksInSys = (db?.tasks || []).filter(t => {
      const goal = (db?.goals || []).find(g => g.id === t.goalId);
      return goal?.system === sys;
    }).length;
    
    return {
      subject: sys,
      A: projectsInSys * 20, // Normalized
      B: (tasksInSys / (totalTasks || 1)) * 100,
      fullMark: 100,
    };
  });

  const translations = {
    performance: { en: "Security Posture KPI", ar: "مؤشر أداء الحالة الأمنية" },
    completion: { en: "Projects Pipeline", ar: "سير عمل المشاريع" },
    health: { en: "Infrastructure Health", ar: "سلامة البنية التحتية" },
    systems: { en: "System Coverage Mapping", ar: "خريطة تغطية الأنظمة" },
    status: { en: "Task Execution Matrix", ar: "مصفوفة تنفيذ المهام" },
    active: { en: "Active Assets", ar: "الأصول النشطة" },
    efficiency: { en: "Efficiency Rate", ar: "معدل الكفاءة" },
  };

  return (
    <div className={cn("space-y-8 pb-10", isAr && "font-['Cairo']")}>
      {/* Dynamic Hero Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {isAr ? "نظرة عامة على الأمن" : "Security Operations Center"}
          </h2>
          <p className="text-[var(--text-secondary)] mt-2 font-medium">
            {isAr ? "مراقبة الأنظمة والمشاريع والمهام في الوقت الفعلي" : "Real-time monitoring of systems, projects, and task execution."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-card px-6 py-4 flex items-center gap-4 bg-accent-blue/5 border-accent-blue/20">
            <Activity className="text-accent-blue animate-pulse" size={24} />
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">
                {translations.efficiency[lang]}
              </p>
              <h4 className="text-2xl font-mono font-bold text-accent-blue glow-text">{kpi.toFixed(1)}%</h4>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label={translations.performance[lang]} 
          value={`${kpi.toFixed(1)}%`} 
          icon={Zap}
          color="blue"
          trend="+4.2%"
        />
        <StatCard 
          label={translations.completion[lang]} 
          value={`${projectCompletion.toFixed(0)}%`} 
          icon={CheckCircle2}
          color="green"
          trend="+12%"
        />
        <StatCard 
          label={translations.health[lang]} 
          value="STABLE" 
          icon={Shield}
          color="indigo"
          isStatus
        />
        <StatCard 
          label={translations.active[lang]} 
          value={totalProjects.toString()} 
          icon={Briefcase}
          color="blue"
          trend="0%"
        />
        <Link to="/setup" className="block h-full">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="glass-card p-6 h-full border-accent-blue/20 bg-accent-blue/5 shadow-sm relative overflow-hidden group cursor-pointer"
          >
            <div className="relative z-10 flex flex-col h-full">
              <p className="text-[10px] font-bold text-accent-blue uppercase tracking-widest mb-6">{isAr ? "نسخة سطح المكتب" : "DESKTOP VERSION"}</p>
              <div className="flex flex-col gap-2 mt-auto">
                <h4 className="text-lg font-bold text-white tracking-tight">{isAr ? "تحميل الملف الآن" : "Download Setup"}</h4>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                  {isAr ? "تثبيت بنقرة واحدة للويندوز" : "Direct NSIS Installer"}
                </p>
              </div>
            </div>
            <div className="absolute -top-4 -right-4 text-accent-blue opacity-10 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-125">
              <Download size={100} />
            </div>
          </motion.div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Radar Chart: Security Coverage */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-8 min-h-[450px] shadow-xl relative overflow-hidden"
        >
          <div className="mb-8 z-10 relative">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{translations.systems[lang]}</h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 opacity-70">Cross-platform integration metric</p>
          </div>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }} />
                <Radar
                  name="Coverage"
                  dataKey="A"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.3}
                />
                <Radar
                  name="Activity"
                  dataKey="B"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.3}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "var(--nav-bg)", borderRadius: "12px", border: "1px solid var(--glass-border)", color: "#fff" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Area Chart: Performance Trend */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 glass-card p-8 flex flex-col shadow-xl"
        >
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">{isAr ? "تحليل النزعة" : "Performance Analysis Trend"}</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 opacity-70">KPI Growth Quarter-to-Date</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
              <span className="w-2 h-2 bg-accent-blue rounded-full pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isAr ? "مباشر" : "Live"}</span>
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  hide
                />
                <Tooltip 
                   contentStyle={{ backgroundColor: "var(--nav-bg)", borderRadius: "12px", border: "1px solid var(--glass-border)", color: "#fff" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3B82F6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Task Distribution, Recent Alerts and Daily Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 flex flex-col gap-8">
          <div className="glass-card p-8 flex flex-col items-center">
            <div className="w-full mb-8">
               <h3 className="text-md font-bold text-[var(--text-primary)]">{translations.status[lang]}</h3>
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 opacity-70">Task distribution by flow</p>
            </div>
            <div className="h-[200px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                     contentStyle={{ backgroundColor: "var(--nav-bg)", borderRadius: "12px", border: "1px solid var(--glass-border)", color: "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-[var(--text-primary)]">
                  <span className="text-2xl font-mono font-bold">{totalTasks}</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{isAr ? "المجموع" : "TOTAL"}</span>
                </div>
            </div>
            <div className="w-full mt-6 space-y-4">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full ring-4 ring-opacity-20" style={{ backgroundColor: item.color, "--tw-ring-color": item.color } as any} />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{item.name}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)]">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Checklist Section */}
          <div className="glass-card p-8 bg-accent-blue/5 border-accent-blue/10">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-tighter">{isAr ? "قائمة المهام اليومية" : "Daily Ops Checklist"}</h3>
              <CheckCircle2 size={16} className="text-accent-blue" />
            </div>
            <div className="space-y-4">
              {(db.settings?.checklist || []).map((item, i) => (
                <label key={i} className="flex items-start gap-3 group cursor-pointer">
                  <div className="mt-0.5 w-4 h-4 rounded border border-white/20 group-hover:border-accent-blue/50 flex items-center justify-center transition-all">
                    <div className="w-2 h-2 bg-accent-blue rounded-sm opacity-0 scale-50 group-hover:opacity-30 group-hover:scale-100 transition-all" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-colors">{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 glass-card p-8">
           <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-primary)]">{isAr ? "تنبيهات البنية التحتية" : "Infrastructure Governance Alerts"}</h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 opacity-70">Critical system logs and risk analysis</p>
              </div>
              <button className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest border border-white/5">
                {isAr ? "عرض الكل" : "View Archive"}
              </button>
           </div>
           
           <div className="space-y-4">
              {(db.tasks || []).filter(t => t.status === "Delayed").length > 0 ? (
                (db.tasks || []).filter(t => t.status === "Delayed").map((task, i) => (
                  <div key={i} className="flex items-center gap-6 p-4 rounded-2xl bg-white/2 hover:bg-white/5 transition-all border border-white/5 group">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/5 group-hover:scale-110 transition-transform text-danger-red")}>
                        <Clock size={18} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-danger-red">Delayed</p>
                          <span className="text-[10px] font-mono font-bold text-slate-600">{task.dueDate}</span>
                        </div>
                        <p className="text-sm font-bold text-[var(--text-primary)] mt-1">{task.title} - {task.jiraId}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center bg-white/[0.02] rounded-2xl border border-dashed border-white/10">
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{isAr ? "لا توجد تنبيهات نشطة" : "No active governance alerts"}</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, trend, isStatus }: { label: string, value: string, icon: any, color: string, trend?: string, isStatus?: boolean }) {
  const colorMap: Record<string, string> = {
    blue: "text-accent-blue",
    green: "text-success-green",
    red: "text-danger-red",
    indigo: "text-white",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="glass-card p-6 border-white/5 shadow-sm relative overflow-hidden group"
    >
      <div className="relative z-10 flex flex-col h-full">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 opacity-80">{label}</p>
        <div className="flex items-baseline justify-between mt-auto">
          <h4 className={cn("text-3xl font-mono font-bold tracking-tight glow-text leading-none", colorMap[color])}>{value}</h4>
          {trend && (
            <span className="text-[10px] font-bold bg-white/5 px-2 py-1 rounded-lg text-slate-400 group-hover:text-accent-blue transition-colors">
              {trend}
            </span>
          )}
          {isStatus && (
            <div className="flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-success-green rounded-full animate-pulse" />
               <span className="text-[9px] font-bold text-success-green uppercase">Live</span>
            </div>
          )}
        </div>
      </div>
      <div className={cn("absolute -top-4 -right-4 opacity-[0.03] transition-transform duration-700 group-hover:rotate-12 group-hover:scale-125", colorMap[color])}>
        <Icon size={120} />
      </div>
    </motion.div>
  );
}
