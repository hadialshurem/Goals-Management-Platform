import { useState } from "react";
import { DB, Goal, SystemType, GoalStatus } from "../types";
import { 
  Plus, 
  Search, 
  Target, 
  MoreVertical,
  Activity,
  ArrowUpRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../service";
import { cn } from "../lib/utils";

interface GoalsProps {
  db: DB;
  refreshData: () => void;
  lang: "en" | "ar";
}

export default function Goals({ db, refreshData, lang }: GoalsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [filter, setFilter] = useState("");
  const isAr = lang === "ar";

  const filteredGoals = (db?.goals || []).filter(g => 
    g.name.toLowerCase().includes(filter.toLowerCase()) || 
    g.system.toLowerCase().includes(filter.toLowerCase())
  );

  const t = {
    title: { en: "Strategic Goals", ar: "الأهداف الاستراتيجية" },
    search: { en: "Search organizational objectives...", ar: "البحث في الأهداف التنظيمية..." },
    create: { en: "Define Goal", ar: "تعريف هدف" },
  };

  return (
    <div className={cn("space-y-8 pb-20", isAr && "font-['Cairo']")}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
           <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] uppercase">
            {t.title[lang]}
          </h2>
          <p className="text-[10px] font-bold text-accent-blue uppercase tracking-[0.2em] mt-1">High-Level Performance KPIs</p>
        </div>
      </div>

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
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-white/5 text-white rounded-xl text-xs font-bold border border-white/10 hover:bg-white/10 transition-all uppercase tracking-widest"
        >
          <Plus size={18} className="text-accent-blue" />
          {t.create[lang]}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <AnimatePresence mode="popLayout">
          {filteredGoals.map((goal, i) => (
            <GoalCard 
              key={goal.id} 
              goal={goal} 
              index={i} 
              db={db} 
              lang={lang} 
              onEdit={() => {
                setEditingGoal(goal);
                setIsModalOpen(true);
              }}
            />
          ))}
        </AnimatePresence>
      </div>

      {isModalOpen && (
        <CreateGoalModal 
          lang={lang}
          goal={editingGoal}
          onClose={() => {
            setIsModalOpen(false);
            setEditingGoal(null);
          }} 
          projects={db.projects}
          onSave={async (g) => {
            if (editingGoal) {
              const updatedGoals = db.goals.map(item => item.id === editingGoal.id ? { ...item, ...g } : item);
              await api.saveDB({ ...db, goals: updatedGoals });
            } else {
              await api.addGoal(g);
            }
            refreshData();
            setIsModalOpen(false);
            setEditingGoal(null);
          }} 
        />
      )}
    </div>
  );
}

function GoalCard({ goal, index, db, lang, onEdit }: { goal: Goal, index: number, db: DB, lang: "en" | "ar", onEdit: () => void }) {
  const linkedProject = (db?.projects || []).find(p => p.id === goal.projectId);
  const tasks = (db?.tasks || []).filter(t => t.goalId === goal.id);
  const completedTasks = tasks.filter(t => t.status === "Done").length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;
  const isAr = lang === "ar";

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
      className="glass-card p-8 border-white/5 group hover:border-accent-blue/30 transition-all duration-500 relative overflow-hidden"
    >
      <div className="flex items-start gap-8 z-10 relative">
        <div className="w-16 h-16 bg-accent-blue/5 text-accent-blue rounded-2xl flex items-center justify-center shrink-0 border border-accent-blue/10 group-hover:scale-110 transition-transform duration-500">
          <Target size={32} className="glow-text" />
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-white group-hover:text-accent-blue transition-colors leading-tight">{goal.name}</h3>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-[10px] font-black text-accent-blue uppercase tracking-[0.2em]">{goal.system}</span>
                <span className="w-1 h-1 bg-white/10 rounded-full" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{isAr ? "المؤشر" : "METRIC"}: {goal.kpi}</span>
              </div>
            </div>
            <button 
              onClick={onEdit}
              className="p-2 text-slate-700 hover:text-white transition-colors"
            >
              <MoreVertical size={18} />
            </button>
          </div>
          
          <div className="mt-10 grid grid-cols-2 gap-10">
            <div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">{isAr ? "تحقيق الهدف" : "ACHIEVEMENT TARGET"}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-mono font-bold text-white glow-text">{goal.target}%</span>
                <span className="text-[10px] text-slate-600 font-bold uppercase">{isAr ? "حد أدنى" : "MIN"}</span>
              </div>
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">{isAr ? "الموعد النهائي" : "REGULATORY DEADLINE"}</p>
              <span className="text-sm font-bold text-slate-400 font-mono italic opacity-80">{goal.deadline}</span>
            </div>
          </div>

          {linkedProject && (
            <div className="mt-10 p-5 bg-white/2 rounded-2xl border border-white/5 flex items-center justify-between group/link hover:bg-white/5 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue">
                   <Activity size={16} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none mb-1">{isAr ? "المشروع المرتبط" : "OPERATIONAL CONTEXT"}</p>
                  <p className="text-sm font-bold text-slate-300 line-clamp-1">{linkedProject.name}</p>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-slate-700 group-hover/link:text-accent-blue transition-colors" />
            </div>
          )}

          <div className="mt-10 pt-6 border-t border-white/5">
            <div className="flex justify-between items-center mb-3">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{isAr ? "دقة تنفيذ المهام" : "TASK EXECUTION FIDELITY"}</span>
                <span className="text-[8px] font-bold text-accent-blue/60 uppercase tracking-wider mt-0.5">
                  {isAr 
                    ? `${completedTasks} من أصل ${tasks.length} مهام منجزة` 
                    : `${completedTasks} of ${tasks.length} tasks completed`}
                </span>
              </div>
              <span className="text-xs font-mono font-extrabold text-white">{progress.toFixed(0)}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className={cn(
                  "h-full transition-all duration-1000 shadow-[0_0_10px_rgba(59,130,246,0.3)]",
                  progress === 100 ? "bg-success-green shadow-success-green/20" : "bg-accent-blue"
                )}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Background Decor */}
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent-blue/5 rounded-full blur-[80px] group-hover:bg-accent-blue/10 transition-all duration-700" />
    </motion.div>
  );
}

function CreateGoalModal({ onClose, onSave, projects, lang, goal }: { onClose: () => void, onSave: (g: any) => void, projects: any[], lang: "en" | "ar", goal?: Goal | null }) {
  const [formData, setFormData] = useState({
    name: goal?.name || "",
    system: goal?.system || "Firewall" as SystemType,
    projectId: goal?.projectId || "",
    kpi: goal?.kpi || "",
    target: goal?.target || 90,
    owner: goal?.owner || "Hadi Al-Shurem",
    deadline: goal?.deadline || "",
    status: goal?.status || "Active" as GoalStatus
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
                {goal ? (isAr ? "تعديل هدف استراتيجي" : "Edit Strategic Objective") : (isAr ? "تحديد هدف استراتيجي" : "Define Strategic Objective")}
              </h2>
              <p className="text-[10px] text-accent-blue uppercase tracking-[0.3em] font-bold mt-2">
                {goal ? (isAr ? "تحديث معايير النزاهة" : "Update Target Integrity") : (isAr ? "إعداد هدف جديد" : "Target Integrity Setting")}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
              <Plus size={20} className="rotate-45 text-slate-500" />
            </button>
          </div>
          
          <div className="space-y-8">
            <div>
              <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "وصف الهدف" : "Objective Identity"}</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none text-md font-bold" 
                placeholder={isAr ? "مثال: زيادة حماية شبكة الربط" : "e.g. Zero-Packet-Loss Protocol"}
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "الهدف (%)" : "Achievement Floor (%)"}</label>
                <input 
                  type="number" 
                  value={formData.target}
                  onChange={e => setFormData({...formData, target: parseInt(e.target.value)})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold font-mono"
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "نوع المؤشر" : "Success Metric"}</label>
                <input 
                  type="text" 
                  value={formData.kpi}
                  onChange={e => setFormData({...formData, kpi: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                  placeholder={isAr ? "مثال: التوافق" : "e.g. Compliance Rate"}
                />
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "المحرك" : "Infrastructure Engine"}</label>
                <select 
                  value={formData.system}
                  onChange={e => setFormData({...formData, system: e.target.value as SystemType})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  {["Firewall", "F5", "Endpoint", "Akamai", "Segmentation", "Administration"].map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "المشروع المرتبط" : "Parent Context"}</label>
                <select 
                  value={formData.projectId}
                  onChange={e => setFormData({...formData, projectId: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                >
                  <option value="" className="bg-slate-900">None</option>
                  {projects.map(p => <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>)}
                </select>
              </div>

              <div className="col-span-2">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-3">{isAr ? "تاريخ المراجعة" : "Audit Deadline"}</label>
                <input 
                  type="date" 
                  value={formData.deadline}
                  onChange={e => setFormData({...formData, deadline: e.target.value})}
                  className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-black/40 px-10 py-8 flex justify-end gap-6 border-t border-white/5">
          <button onClick={onClose} className="font-bold text-slate-600 hover:text-white transition-colors text-[10px] uppercase tracking-widest">{isAr ? "إلغاء الأمر" : "Cancel Definition"}</button>
          <button 
            disabled={!formData.name || !formData.kpi}
            onClick={() => onSave(formData)}
            className="px-10 py-3 bg-accent-blue text-white rounded-xl font-black shadow-lg shadow-accent-blue/10 hover:bg-blue-600 disabled:opacity-50 transition-all text-[10px] uppercase tracking-widest"
          >
             {goal ? (isAr ? "حفظ التغييرات" : "Save Objective") : (isAr ? "تأكيد الهدف" : "Commit Objective")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
