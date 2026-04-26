import { useState } from "react";
import { DB, Document } from "../types";
import { 
  Search, 
  File, 
  Calendar, 
  Download, 
  MoreVertical,
  Briefcase,
  Target,
  UploadCloud,
  Eye,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

interface DocumentationProps {
  db: DB;
  lang: "en" | "ar";
}

export default function Documentation({ db, lang }: DocumentationProps) {
  const [filter, setFilter] = useState("");
  const isAr = lang === "ar";

  const filteredDocs = (db?.documents || []).filter(d => 
    d.title.toLowerCase().includes(filter.toLowerCase())
  );

  const t = {
    title: { en: "Documentation Repository", ar: "مستودع التوثيق" },
    search: { en: "Search secure records...", ar: "البحث في السجلات المؤمنة..." },
    upload: { en: "Ingest Asset", ar: "إدراج أصل" },
    docTitle: { en: "Asset Title", ar: "عنوان الأصل" },
    entity: { en: "Linked Resource", ar: "المورد المرتبط" },
    date: { en: "Logged At", ar: "تاريخ التسجيل" },
  };

  return (
    <div className={cn("space-y-8 pb-20", isAr && "font-['Cairo']")}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
           <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] uppercase">
            {t.title[lang]}
          </h2>
          <p className="text-[10px] font-bold text-accent-blue uppercase tracking-[0.2em] mt-1">Immutable Technical Asset Store</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-4 border-white/5 bg-white/5">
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
          className="flex items-center gap-2 px-8 py-3 bg-white/5 text-white rounded-xl text-xs font-bold border border-white/10 hover:bg-white/10 transition-all font-mono uppercase tracking-widest leading-none shadow-sm"
        >
          <UploadCloud size={18} className="text-accent-blue" />
          {t.upload[lang]}
        </button>
      </div>

      <div className="glass-card overflow-hidden border-white/5 bg-transparent">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/5">
            <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
              <th className="px-8 py-5">{t.docTitle[lang]}</th>
              <th className="px-8 py-5">{t.entity[lang]}</th>
              <th className="px-8 py-5">{t.date[lang]}</th>
              <th className="px-8 py-5 text-right font-bold pr-12">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredDocs.map((doc) => {
              const entity = doc.linkedEntityType === "project" 
                ? db.projects.find(p => p.id === doc.linkedEntityId)
                : db.goals.find(g => g.id === doc.linkedEntityId);

              return (
                <tr key={doc.id} className="group hover:bg-white/5 transition-all duration-300">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-white/2 rounded-xl flex items-center justify-center text-slate-600 group-hover:text-accent-blue group-hover:border-accent-blue/30 border border-white/5 transition-all duration-500 transform group-hover:rotate-6">
                        <File size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-white group-hover:text-accent-blue transition-colors text-md">{doc.title}</p>
                        <div className="flex items-center gap-2 mt-1.5 opacity-60">
                           <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Security Clearance:</span>
                           <span className="px-1.5 py-0.5 bg-accent-blue/10 text-accent-blue text-[8px] font-black rounded uppercase">INTERNAL</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    {entity ? (
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 group-hover:border-accent-blue/20 transition-colors">
                          {doc.linkedEntityType === "project" ? <Briefcase size={12} className="text-slate-500" /> : <Target size={12} className="text-slate-500" />}
                        </div>
                        <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">{entity.name}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 opacity-30 italic">
                        <ShieldAlert size={12} className="text-slate-500" />
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">Unresolved</span>
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-slate-500 font-mono">
                      <Calendar size={14} className="opacity-40" />
                      <span className="text-[11px] font-black uppercase">{doc.date}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right pr-12">
                    <div className="flex items-center justify-end gap-3 opacity-20 group-hover:opacity-100 transition-all transform group-hover:translate-x-[-10px]">
                      <button className="p-2.5 text-slate-500 hover:text-accent-blue hover:bg-white/5 rounded-xl transition-all">
                        <Eye size={18} />
                      </button>
                      <button className="p-2.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                        <Download size={18} />
                      </button>
                      <button className="p-2.5 text-slate-500 hover:text-white transition-all">
                        <MoreVertical size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <AnimatePresence>
        {filteredDocs.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center glass-card border-dashed border-white/10 bg-transparent"
          >
            <div className="w-24 h-24 bg-white/2 rounded-full flex items-center justify-center mb-8 border border-white/5 relative">
              <File size={48} className="text-slate-800" />
              <div className="absolute inset-0 bg-accent-blue/10 blur-[40px] rounded-full animate-pulse" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{isAr ? "المستودع فارغ" : "Secure Archive Empty"}</h3>
            <p className="text-xs text-slate-600 mt-3 max-w-sm font-bold uppercase tracking-widest leading-loose">
              Initiate an ingest procedure or clear the current search buffer to view assets.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
