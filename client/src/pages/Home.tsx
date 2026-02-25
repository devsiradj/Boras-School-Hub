import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Image as ImageIcon, Download, Eye, Layers, BookOpen, Search } from "lucide-react";
import { useDocuments } from "@/hooks/use-documents";
import type { Document } from "@shared/schema";

// Shared Constants for Algerian High School System
export const YEARS = ['السنة الأولى', 'السنة الثانية', 'السنة الثالثة'];
export const BRANCHES_Y1 = ['جذع مشترك علوم وتكنولوجيا', 'جذع مشترك آداب'];
export const BRANCHES_Y2_3 = ['علوم تجريبية', 'رياضيات', 'تقني رياضي', 'تسيير واقتصاد', 'لغات أجنبية', 'آداب وفلسفة'];

export function getBranchesForYear(year: string) {
  if (year === 'السنة الأولى') return BRANCHES_Y1;
  if (year === 'السنة الثانية' || year === 'السنة الثالثة') return BRANCHES_Y2_3;
  return [];
}

export default function Home() {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');

  // Reset branch if it's incompatible with newly selected year
  useEffect(() => {
    const validBranches = getBranchesForYear(selectedYear);
    if (selectedBranch && !validBranches.includes(selectedBranch)) {
      setSelectedBranch('');
    }
  }, [selectedYear]);

  const { data: documents, isLoading } = useDocuments(selectedYear, selectedBranch);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-3xl mx-auto space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-bold text-sm mb-4">
              <BookOpen className="w-4 h-4" />
              <span>مساحة التعلم الرقمية</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground leading-tight">
              مرحباً بكم في منصة<br className="hidden sm:block"/> ثانوية بوراس عبد الرحمان
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
              تصفح وقم بتنزيل الملفات والدروس الخاصة بمرحلتك الدراسية بسهولة. منصة مصممة خصيصاً لتسهيل وصولك للموارد التعليمية.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="glass-card p-6 md:p-8 rounded-3xl premium-shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Year Select */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-foreground flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                المستوى الدراسي
              </label>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full px-5 py-4 appearance-none rounded-2xl border-2 border-border bg-white text-foreground font-semibold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm cursor-pointer"
                >
                  <option value="">-- اختر السنة --</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                  ▼
                </div>
              </div>
            </div>

            {/* Branch Select */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                الشعبة
              </label>
              <div className="relative">
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  disabled={!selectedYear}
                  className="w-full px-5 py-4 appearance-none rounded-2xl border-2 border-border bg-white text-foreground font-semibold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm cursor-pointer disabled:bg-black/5 disabled:cursor-not-allowed"
                >
                  <option value="">-- اختر الشعبة --</option>
                  {getBranchesForYear(selectedYear).map(b => <option key={b} value={b}>{b}</option>)}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                  ▼
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Search className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">الملفات المتاحة</h2>
          {documents && documents.length > 0 && (
            <span className="bg-black/5 px-3 py-1 rounded-lg text-sm font-bold text-muted-foreground">
              {documents.length} ملف
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white border border-border/50 rounded-2xl p-6 h-48 animate-pulse shadow-sm flex flex-col justify-between">
                <div className="w-12 h-12 bg-black/5 rounded-xl mb-4"></div>
                <div className="h-5 bg-black/5 rounded-md w-3/4 mb-2"></div>
                <div className="h-4 bg-black/5 rounded-md w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (!documents || documents.length === 0) ? (
          <div className="text-center py-20 bg-white border-2 border-dashed border-border rounded-3xl">
            <FileText className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">لا توجد ملفات</h3>
            <p className="text-muted-foreground mt-2 font-medium">يرجى تحديد السنة والشعبة أو التحقق مرة أخرى لاحقاً.</p>
          </div>
        ) : (
          <motion.div 
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.05 }
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {documents.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </div>
  );
}

function DocumentCard({ doc }: { doc: Document }) {
  const isImage = doc.fileType === 'image';
  
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.95 },
        show: { opacity: 1, y: 0, scale: 1 }
      }}
      className="bg-white rounded-3xl p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-border/50 hover:shadow-[0_8px_30px_rgba(22,163,74,0.12)] hover:-translate-y-1 hover:border-primary/20 transition-all duration-300 group flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
          isImage ? 'bg-blue-50 text-blue-500 group-hover:bg-blue-500 group-hover:text-white' 
                  : 'bg-red-50 text-red-500 group-hover:bg-red-500 group-hover:text-white'
        }`}>
          {isImage ? <ImageIcon className="w-7 h-7" /> : <FileText className="w-7 h-7" />}
        </div>
        <div className="text-left text-xs font-bold px-3 py-1.5 bg-black/5 text-muted-foreground rounded-lg">
          {new Date(doc.createdAt || Date.now()).toLocaleDateString('ar-DZ')}
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-foreground mb-2 line-clamp-2 leading-tight flex-1" title={doc.title}>
        {doc.title}
      </h3>
      
      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-xs font-semibold px-2.5 py-1 bg-primary/10 text-primary rounded-md">
          {doc.year}
        </span>
        <span className="text-xs font-semibold px-2.5 py-1 bg-primary/10 text-primary rounded-md truncate max-w-[150px]" title={doc.branch}>
          {doc.branch}
        </span>
      </div>

      <div className="flex gap-3 mt-auto pt-4 border-t border-border/50">
        <a 
          href={doc.fileUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-black/5 hover:bg-black/10 text-foreground font-bold rounded-xl transition-colors"
        >
          <Eye className="w-4 h-4" />
          <span>عرض</span>
        </a>
        <a 
          href={doc.fileUrl} 
          download
          target="_blank" 
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-l from-primary to-primary/80 text-white font-bold rounded-xl premium-shadow hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>تنزيل</span>
        </a>
      </div>
    </motion.div>
  );
}
