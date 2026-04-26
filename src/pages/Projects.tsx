import { useState } from "react";
import { DB, Project, SystemType, ProjectStatus } from "../types";
import { 
  Plus, 
  Search, 
  MoreVertical, 
  LayoutGrid, 
  List, 
  ArrowRight,
  Shield,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../service";
import { cn } from "../lib/utils";

interface ProjectsProps {
  db: DB;
  refreshData: () => void;
  lang: "en" | "ar";
}

export default function Projects({ db, refreshData, lang }: ProjectsProps) {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus | "All">("All");
  const isAr = lang === "ar";

  const statuses: (ProjectStatus | "All")[] = ["All", "Not Started", "In Progress", "At Risk", "Delayed", "Completed"];

  const filteredProjects = (db?.projects || []).filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(filter.toLowerCase()) || 
                         p.system.toLowerCase().includes(filter.toLowerCase());
    const matchesStatus = selectedStatus === "All" || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const t = {
    title: { en: "Project Portfolios", ar: "محافظ المشاريع" },
    search: { en: "Filter projects or systems...", ar: "تصفية المشاريع أو الأنظمة..." },
    create: { en: "New Project", ar: "مشروع جديد" },
    grid: { en: "Grid", ar: "شبكة" },
    list: { en: "List", ar: "قائمة" },
    name: { en: "Project Name", ar: "اسم المشروع" },
    system: { en: "Engine", ar: "المحرك" },
    status: { en: "Status", ar: "الحالة" },
    owner: { en: "Owner", ar: "المالك" },
    progress: { en: "Impact", ar: "الأثر" },
    timeline: { en: "Timeline", ar: "الجدول الزمني" },
  };

  return (
    <div className={cn("space-y-8 pb-20", isAr && "font-['Cairo']")}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
           <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] uppercase">
            {t.title[lang]}
          </h2>
          <p className="text-[10px] font-bold text-accent-blue uppercase tracking-[0.2em] mt-1">Infrastructure Strategic Initiatives</p>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-4 border-white/5 bg-white/5">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder={t.search[lang]} 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border-none rounded-xl text-xs focus:ring-1 focus:ring-accent-blue text-white transition-all placeholder:text-slate-600 outline-none font-bold"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center p-1 bg-black/20 rounded-xl border border-white/5">
              <button 
                onClick={() => setView("grid")}
                className={cn("p-2 rounded-lg transition-all", view === "grid" ? "bg-accent-blue text-white shadow-lg" : "text-slate-500 hover:text-slate-300")}
              >
                <LayoutGrid size={18} />
              </button>
              <button 
                onClick={() => setView("list")}
                className={cn("p-2 rounded-lg transition-all", view === "list" ? "bg-accent-blue text-white shadow-lg" : "text-slate-500 hover:text-slate-300")}
              >
                <List size={18} />
              </button>
            </div>
            
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-white/5 text-white rounded-xl text-xs font-bold border border-white/10 hover:bg-white/10 transition-all uppercase tracking-widest"
            >
              <Plus size={18} className="text-accent-blue" />
              {t.create[lang]}
            </button>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-3">
          {statuses.map((status) => {
            const labels: Record<string, {en: string, ar: string}> = {
              "All": { en: "All Projects", ar: "كل المشاريع" },
              "Completed": { en: "Completed", ar: "منجز" },
              "In Progress": { en: "In Progress", ar: "قيد التنفيذ" },
              "At Risk": { en: "At Risk", ar: "تحت الخطر" },
              "Delayed": { en: "Delayed", ar: "متأخر" },
              "Not Started": { en: "Pending", ar: "قيد الانتظار" }
            };
            
            const isActive = selectedStatus === status;
            
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                  isActive 
                    ? "bg-accent-blue/10 border-accent-blue text-accent-blue shadow-[0_0_15px_-5px_var(--glow-color)]" 
                    : "bg-white/5 border-white/5 text-slate-500 hover:border-white/20 hover:text-slate-300"
                )}
              >
                {labels[status][lang]}
              </button>
            );
          })}
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, i) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                index={i} 
                lang={lang} 
                onEdit={() => {
                  setEditingProject(project);
                  setIsModalOpen(true);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="glass-card overflow-hidden border-white/5 bg-transparent">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/5">
              <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-8 py-5">{t.name[lang]}</th>
                <th className="px-8 py-5">{t.system[lang]}</th>
                <th className="px-8 py-5">{t.status[lang]}</th>
                <th className="px-8 py-5">{t.owner[lang]}</th>
                <th className="px-8 py-5">{t.progress[lang]}</th>
                <th className="px-8 py-5">{t.timeline[lang]}</th>
                <th className="px-8 py-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProjects.map(project => (
                <ProjectRow 
                  key={project.id} 
                  project={project} 
                  lang={lang} 
                  onEdit={() => {
                    setEditingProject(project);
                    setIsModalOpen(true);
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <CreateProjectModal 
          lang={lang}
          project={editingProject}
          onClose={() => {
            setIsModalOpen(false);
            setEditingProject(null);
          }} 
          onSave={async (p) => {
            if (editingProject) {
              const updatedProjects = db.projects.map(item => item.id === editingProject.id ? { ...item, ...p } : item);
              await api.saveDB({ ...db, projects: updatedProjects });
            } else {
              await api.addProject(p);
            }
            refreshData();
            setIsModalOpen(false);
            setEditingProject(null);
          }} 
        />
      )}
    </div>
  );
}

function ProjectCard({ project, index, lang, onEdit }: { project: Project, index: number, lang: "en" | "ar", onEdit: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card p-8 border-white/5 hover:border-accent-blue/30 transition-all duration-500 group flex flex-col h-full relative"
    >
      <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity">
        <Shield size={120} />
      </div>

      <div className="flex items-start justify-between mb-8 z-10">
        <span className="px-2.5 py-1 bg-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest rounded-lg border border-white/10 group-hover:border-accent-blue/30 transition-colors">
          {project.system}
        </span>
        <button 
          onClick={onEdit}
          className="text-slate-600 hover:text-white transition-colors"
        >
          <MoreVertical size={16} />
        </button>
      </div>
      
      <div className="z-10">
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-accent-blue transition-colors leading-tight">{project.name}</h3>
        <div className="flex items-center gap-2">
           <Briefcase size={12} className="text-slate-600" />
           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{project.owner}</p>
        </div>
      </div>
      
      <div className="mt-12 space-y-6 z-10">
        <div>
          <div className="flex justify-between items-center mb-2 font-mono">
             <span className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">{lang === "ar" ? "الأثر" : "IMPACT"}</span>
             <span className="text-sm font-bold text-accent-blue glow-text">{project.progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              className="h-full bg-accent-blue rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" 
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <StatusBadge status={project.status} lang={lang} />
          <button className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 hover:text-white hover:border-accent-blue/50 transition-all">
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ProjectRow({ project, lang, onEdit }: { project: Project, lang: "en" | "ar", onEdit: () => void }) {
  return (
    <tr className="hover:bg-white/5 transition-colors group">
      <td className="px-8 py-5">
        <span className="font-bold text-white group-hover:text-accent-blue transition-colors">{project.name}</span>
      </td>
      <td className="px-8 py-5">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{project.system}</span>
      </td>
      <td className="px-8 py-5">
        <StatusBadge status={project.status} lang={lang} />
      </td>
      <td className="px-8 py-5 text-xs font-bold text-slate-400">{project.owner}</td>
      <td className="px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden shrink-0">
            <div className="h-full bg-accent-blue" style={{ width: `${project.progress}%` }} />
          </div>
          <span className="text-[10px] font-mono font-bold text-white">{project.progress}%</span>
        </div>
      </td>
      <td className="px-8 py-5 text-[10px] text-slate-600 font-mono font-bold uppercase">{project.startDate} — {project.endDate || "N/A"}</td>
      <td className="px-8 py-5 text-right">
        <button 
          onClick={onEdit}
          className="p-2 text-slate-700 hover:text-white opacity-40 group-hover:opacity-100 transition-all"
        >
          <MoreVertical size={16} />
        </button>
      </td>
    </tr>
  );
}

function StatusBadge({ status, lang }: { status: ProjectStatus, lang: "en" | "ar" }) {
  const isAr = lang === "ar";
  const styles: Record<ProjectStatus, string> = {
    "Completed": "text-success-green border-success-green/20 bg-success-green/5",
    "In Progress": "text-accent-blue border-accent-blue/20 bg-accent-blue/5",
    "At Risk": "text-warning-amber border-warning-amber/20 bg-warning-amber/5",
    "Delayed": "text-danger-red border-danger-red/20 bg-danger-red/5",
    "Not Started": "text-slate-500 border-white/10 bg-white/5"
  };

  const labels: Record<ProjectStatus, {en: string, ar: string}> = {
    "Completed": { en: "Completed", ar: "منجز" },
    "In Progress": { en: "In Progress", ar: "قيد التنفيذ" },
    "At Risk": { en: "At Risk", ar: "تحت الخطر" },
    "Delayed": { en: "Delayed", ar: "متأخر" },
    "Not Started": { en: "Pending", ar: "قيد الانتظار" }
  };

  return (
    <span className={cn("text-[8px] font-black uppercase tracking-[0.1em] px-2 py-0.5 rounded border", styles[status])}>
      {labels[status][lang]}
    </span>
  );
}

function CreateProjectModal({ onClose, onSave, lang, project }: { onClose: () => void, onSave: (p: any) => void, lang: "en" | "ar", project?: Project | null }) {
  const [formData, setFormData] = useState({
    name: project?.name || "",
    system: project?.system || "Firewall" as SystemType,
    owner: project?.owner || "Hadi Al-Shurem",
    startDate: project?.startDate || new Date().toISOString().split('T')[0],
    endDate: project?.endDate || "",
    status: project?.status || "Not Started" as ProjectStatus,
    progress: project?.progress || 0
  });

  const isAr = lang === "ar";

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="glass-card bg-slate-900/90 w-full max-w-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden border-white/5"
      >
        <div className="p-10">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tighter">
                {project ? (isAr ? "تعديل مشروع استراتيجي" : "Edit Infrastructure Project") : (isAr ? "إنشاء مشروع استراتيجي" : "Initialize Infrastructure Project")}
              </h2>
              <p className="text-[10px] text-accent-blue uppercase tracking-[0.3em] font-bold mt-2">
                {project ? (isAr ? "تحديث بيانات السجل" : "Update Portfolio Record") : (isAr ? "تسجيل مشروع جديد" : "New Portfolio Registration")}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
              <Plus size={20} className="rotate-45 text-slate-500" />
            </button>
          </div>
          
          <div className="space-y-8">
            <div>
              <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "اسم المشروع" : "Portfolio Name"}</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold" 
                placeholder={isAr ? "مثال: تحديث أمن الشبكة" : "e.g. CORE-F5-REDUNDANCY-V2"}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "المحرك" : "Target Engine"}</label>
                <select 
                  value={formData.system}
                  onChange={e => setFormData({...formData, system: e.target.value as SystemType})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {["Firewall", "F5", "Endpoint", "Akamai", "Segmentation", "Administration"].map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "الحالة الأولية" : "Initial State"}</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as ProjectStatus})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {["Not Started", "In Progress", "At Risk", "Delayed", "Completed"].map(s => <option key={s} className="bg-slate-900">{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "تاريخ البدء" : "Deployment Start"}</label>
                <input 
                  type="date" 
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "الموعد النهائي" : "Deadline Target"}</label>
                <input 
                  type="date" 
                  value={formData.endDate}
                  onChange={e => setFormData({...formData, endDate: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-black/40 px-10 py-8 flex justify-end gap-6 border-t border-white/5">
          <button onClick={onClose} className="font-bold text-slate-600 hover:text-white transition-colors text-[10px] uppercase tracking-widest">{isAr ? "إلغاء الأمر" : "Cancel Operation"}</button>
          <button 
            disabled={!formData.name}
            onClick={() => onSave(formData)}
            className="px-10 py-3 bg-accent-blue text-white rounded-xl font-black shadow-lg shadow-accent-blue/10 hover:bg-blue-600 disabled:opacity-50 transition-all text-[10px] uppercase tracking-widest"
          >
            {project ? (isAr ? "حفظ التعديلات" : "Save Changes") : (isAr ? "تأكيد السجل" : "Commit Record")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
