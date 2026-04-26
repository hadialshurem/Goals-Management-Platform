import { useState } from "react";
import { DB, AppSettings } from "../types";
import { 
  Settings as SettingsIcon,
  User,
  Shield,
  Monitor,
  Save,
  CheckCircle2
} from "lucide-react";
import { motion } from "motion/react";
import { api } from "../service";
import { cn } from "../lib/utils";

interface SettingsProps {
  db: DB;
  refreshData: () => void;
  lang: "en" | "ar";
}

export default function Settings({ db, refreshData, lang }: SettingsProps) {
  const isAr = lang === "ar";
  const [formData, setFormData] = useState<AppSettings>(db.settings || {
    platformName: "Goals Management",
    platformVersion: "Platform v4.0",
    userName: "Hadi Al-Shurem",
    userRole: "Director General Office"
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.saveDB({ ...db, settings: formData });
      refreshData();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const t = {
    title: { en: "Platform Settings", ar: "إعدادات المنصة" },
    subtitle: { en: "Customize your environment and profile identity.", ar: "تخصيص البيئة وهويتك الشخصية." },
    identity: { en: "User Identity", ar: "هوية المستخدم" },
    platform: { en: "Platform Interface", ar: "واجهة المنصة" },
    userName: { en: "Full Name", ar: "الاسم الكامل" },
    userRole: { en: "Professional Role", ar: "الدور المهني" },
    platformName: { en: "Platform Title", ar: "عنوان المنصة" },
    platformVersion: { en: "System Version", ar: "إصدار النظام" },
    save: { en: "Save Configuration", ar: "حفظ الإعدادات" },
    success: { en: "Settings updated successfully", ar: "تم تحديث الإعدادات بنجاح" }
  };

  return (
    <div className={cn("max-w-4xl mx-auto space-y-12 pb-20", isAr && "font-['Cairo']")}>
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black tracking-tight text-[var(--text-primary)] uppercase flex items-center gap-4">
          <SettingsIcon className="text-accent-blue" size={32} />
          {t.title[lang]}
        </h2>
        <p className="text-[var(--text-secondary)] font-medium">{t.subtitle[lang]}</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* User Identity Section */}
        <section className="glass-card p-10 border-white/5 bg-white/2">
          <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
            <div className="w-12 h-12 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue border border-accent-blue/20">
              <User size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{t.identity[lang]}</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Profile Metadata</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{t.userName[lang]}</label>
              <input 
                type="text" 
                value={formData.userName}
                onChange={e => setFormData({ ...formData, userName: e.target.value })}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{t.userRole[lang]}</label>
              <input 
                type="text" 
                value={formData.userRole}
                onChange={e => setFormData({ ...formData, userRole: e.target.value })}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
              />
            </div>
          </div>
        </section>

        {/* Platform Section */}
        <section className="glass-card p-10 border-white/5 bg-white/2">
          <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/5">
            <div className="w-12 h-12 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue border border-accent-blue/20">
              <Monitor size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{t.platform[lang]}</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Interface Customization</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{t.platformName[lang]}</label>
              <input 
                type="text" 
                value={formData.platformName}
                onChange={e => setFormData({ ...formData, platformName: e.target.value })}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{t.platformVersion[lang]}</label>
              <input 
                type="text" 
                value={formData.platformVersion}
                onChange={e => setFormData({ ...formData, platformVersion: e.target.value })}
                className="w-full bg-white/5 border-white/5 border text-white rounded-xl px-5 py-4 focus:ring-1 focus:ring-accent-blue outline-none font-bold font-mono"
              />
            </div>
          </div>

          <div className="space-y-6">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">{isAr ? "قائمة المهام اليومية" : "Daily Checklist Items"}</label>
            <div className="space-y-4">
              {formData.checklist.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <input 
                    type="text" 
                    value={item}
                    onChange={e => {
                      const newChecklist = [...formData.checklist];
                      newChecklist[index] = e.target.value;
                      setFormData({ ...formData, checklist: newChecklist });
                    }}
                    className="flex-1 bg-white/5 border-white/5 border text-white rounded-xl px-5 py-3 focus:ring-1 focus:ring-accent-blue outline-none font-bold text-sm"
                  />
                  <button 
                    onClick={() => {
                      const newChecklist = formData.checklist.filter((_, i) => i !== index);
                      setFormData({ ...formData, checklist: newChecklist });
                    }}
                    className="px-4 bg-danger-red/10 text-danger-red rounded-xl border border-danger-red/20 hover:bg-danger-red/20 transition-all"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button 
                onClick={() => setFormData({ ...formData, checklist: [...formData.checklist, ""] })}
                className="w-full py-3 bg-white/5 text-slate-400 rounded-xl border border-dashed border-white/10 hover:border-accent-blue/50 hover:text-white transition-all font-bold text-xs uppercase tracking-widest"
              >
                + {isAr ? "إضافة مهمة جديدة" : "Add New Item"}
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="flex items-center justify-between pt-8 border-t border-white/5">
        <div className="flex items-center gap-4">
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-success-green font-bold text-xs"
            >
              <CheckCircle2 size={16} />
              {t.success[lang]}
            </motion.div>
          )}
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-3 px-10 py-4 bg-accent-blue text-white rounded-2xl font-black shadow-lg shadow-accent-blue/20 hover:bg-blue-600 disabled:opacity-50 transition-all uppercase tracking-widest text-xs"
        >
          <Save size={20} />
          {isSaving ? "..." : t.save[lang]}
        </button>
      </div>
    </div>
  );
}
