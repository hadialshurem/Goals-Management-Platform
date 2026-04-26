import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, 
  ChevronRight, 
  ChevronLeft, 
  Download, 
  CheckCircle2, 
  HardDrive, 
  Settings,
  Zap,
  Info,
  X
} from "lucide-react";
import { cn } from "../lib/utils";

interface SetupWizardProps {
  lang: "en" | "ar";
}

export default function SetupWizard({ lang }: SetupWizardProps) {
  const [step, setStep] = useState(0);
  const [installingProgress, setInstallingProgress] = useState(0);
  const isAr = lang === "ar";

  const steps = [
    { id: "welcome", title: isAr ? "مرحباً بك" : "Welcome" },
    { id: "license", title: isAr ? "اتفاقية الترخيص" : "License Agreement" },
    { id: "destination", title: isAr ? "موقع التثبيت" : "Installation Path" },
    { id: "installing", title: isAr ? "يتم التثبيت" : "Installing" },
    { id: "finished", title: isAr ? "اكتمل التثبيت" : "Finished" }
  ];

  const handleNext = () => {
    if (step === 2) {
      setStep(3);
      startSimulation();
    } else {
      setStep(step + 1);
    }
  };

  const startSimulation = () => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        setInstallingProgress(100);
        clearInterval(interval);
        setTimeout(() => setStep(4), 500);
      } else {
        setInstallingProgress(progress);
      }
    }, 400);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] bg-technical-pattern p-6">
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-2xl glass-card overflow-hidden shadow-2xl border-white/5 relative"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent-blue/50 to-transparent opacity-50" />
        
        {/* Header */}
        <div className="bg-slate-900/50 p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-accent-blue/10 rounded-xl flex items-center justify-center border border-accent-blue/20">
              <Shield className="text-accent-blue" size={24} />
            </div>
            <div>
              <h3 className="text-md font-black text-white uppercase tracking-tight">
                {isAr ? "إعداد برنامج إدارة الأهداف" : "Goals Management Setup"}
              </h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Setup Wizard v4.0.2</p>
            </div>
          </div>
          <button 
             onClick={() => window.location.hash = ''} 
             className="p-2 text-slate-600 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Wizard Main Content */}
        <div className="flex flex-col md:flex-row min-h-[350px]">
          {/* Sidebar */}
          <div className="w-full md:w-56 bg-black/20 p-6 border-r border-white/5 space-y-4">
            {steps.map((s, i) => (
              <div 
                key={s.id} 
                className={cn(
                  "flex items-center gap-3 transition-all duration-300",
                  i === step ? "translate-x-2" : "opacity-30"
                )}
              >
                <div className={cn(
                   "w-2 h-2 rounded-full",
                   i === step ? "bg-accent-blue shadow-[0_0_8px_rgba(59,130,246,1)]" : "bg-slate-700"
                )} />
                <span className={cn(
                   "text-[10px] font-black uppercase tracking-widest",
                   i === step ? "text-white" : "text-slate-500"
                )}>
                  {s.title}
                </span>
              </div>
            ))}
            
            <div className="pt-10 mt-10 border-t border-white/5">
              <div className="flex items-center gap-2 text-accent-blue/40">
                <Info size={12} />
                <span className="text-[8px] font-bold uppercase tracking-tighter">Binary verification active</span>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-8 bg-slate-900/10 flex flex-col">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div 
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 mb-6">
                    <Download className="text-accent-blue" size={32} />
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight leading-tight">
                    {isAr ? "مرحباً بك في معالج تثبيت Goals Management" : "Welcome to the Goals Management Installation Wizard"}
                  </h2>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    {isAr ? "سيقوم هذا البرنامج بتثبيت نظام إدارة الأهداف على جهازك. يُنصح بإغلاق البرامج الأخرى قبل البدء." : "This program will install Goals Management on your computer. It is recommended that you close all other applications before continuing."}
                  </p>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2">{isAr ? "اتفاقية الترخيص" : "End User License Agreement"}</h4>
                  <div className="h-40 bg-black/40 rounded-xl p-4 overflow-y-auto border border-white/5 text-[10px] text-slate-500 font-mono leading-relaxed">
                    <p className="mb-2">GOALS MANAGEMENT PLATFORM - COMMERCIAL LICENSE</p>
                    <p className="mb-2">1. Use Policy: This software is intended for security teams and infrastructure management.</p>
                    <p className="mb-2">2. Data Privacy: All dashboard metrics are processed locally or via encrypted enterprise connections.</p>
                    <p className="mb-2">3. Distribution: Redirection or unauthorized copying is strictly prohibited.</p>
                    <p className="mb-2">4. Support: Technical support is provided through the internal SOC channel.</p>
                    <p>--------------------------------------------------</p>
                    <p>By clicking Next, you agree to these legal terms.</p>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                   <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">{isAr ? "اختر مسار التثبيت" : "Select Installation Location"}</h4>
                   <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <HardDrive size={18} className="text-slate-600" />
                        <span className="text-xs font-mono font-bold text-slate-400">C:\Program Files\GoalsManagement</span>
                     </div>
                     <button className="text-[10px] font-bold text-accent-blue uppercase tracking-widest hover:underline cursor-not-allowed">
                       {isAr ? "تغيير" : "Browse"}
                     </button>
                   </div>
                   <div className="flex flex-col gap-2">
                     <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                       <span className="text-slate-600">{isAr ? "المساحة المطلوبة:" : "Space Required:"}</span>
                       <span className="text-slate-400">184.2 MB</span>
                     </div>
                     <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                       <span className="text-slate-600">{isAr ? "المساحة المتوفرة:" : "Space Available:"}</span>
                       <span className="text-success-green">42.8 GB</span>
                     </div>
                   </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8 flex flex-col justify-center h-full"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                       <h4 className="text-xs font-black text-white uppercase tracking-widest">{isAr ? "يتم تثبيت الملفات..." : "extracting binaries..."}</h4>
                       <span className="text-xs font-mono font-bold text-accent-blue">{Math.round(installingProgress)}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        className="h-full bg-accent-blue shadow-[0_0_15px_rgba(59,130,246,0.6)]"
                        animate={{ width: `${installingProgress}%` }}
                      />
                    </div>
                    <p className="text-[10px] font-mono text-slate-600 truncate italic">
                      C:\GoalsManagement\resources\app.asar.unpacked\node_modules\...
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div 
                  key="step4"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 flex flex-col items-center text-center justify-center h-full"
                >
                  <div className="w-20 h-20 bg-success-green/10 rounded-full flex items-center justify-center border border-success-green/20 mb-4 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                    <CheckCircle2 className="text-success-green" size={40} />
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    {isAr ? "اكتمل التثبيت بنجاح" : "Installation Complete"}
                  </h2>
                  <p className="text-sm text-slate-400 font-medium max-w-sm">
                    {isAr ? "تم تثبيت المنصة بنجاح على هذا الجهاز. يمكنك الآن البدء في استخدامها من خلال الاختصار الموجود على سطح المكتب." : "Goals Management has been successfully installed. You can now launch the application using the shortcut on your desktop."}
                  </p>
                  <div className="flex items-center gap-2 mt-4 px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                     <Zap size={14} className="text-accent-blue" />
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Launch Goals Management Platform</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-900/50 p-6 border-t border-white/5 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <Settings size={14} className="text-slate-700" />
             <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest">Version 4.0.0.128</span>
           </div>
           
           <div className="flex items-center gap-4">
             {step < 3 && (
               <button 
                 onClick={() => setStep(step - 1)}
                 disabled={step === 0}
                 className="flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white disabled:opacity-0 transition-all border border-white/5 hover:bg-white/5"
               >
                 <ChevronLeft size={16} />
                 {isAr ? "السابق" : "Back"}
               </button>
             )}
             
             {step < 3 ? (
               <button 
                 onClick={handleNext}
                 className="flex items-center gap-2 px-8 py-2 bg-accent-blue rounded-xl text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] hover:scale-105 active:scale-95 transition-all"
               >
                 {step === 2 ? (isAr ? "تثبيت" : "Install") : (isAr ? "التالي" : "Next")}
                 <ChevronRight size={16} />
               </button>
             ) : step === 4 ? (
               <button 
                 onClick={() => window.location.hash = ''}
                 className="px-10 py-2 bg-success-green rounded-xl text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:scale-105 transition-all"
               >
                 {isAr ? "إنهاء" : "Finish"}
               </button>
             ) : null}
           </div>
        </div>
      </motion.div>
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent-blue/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] animate-pulse" />
      </div>
    </div>
  );
}
