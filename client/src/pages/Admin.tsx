import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, FileText, UploadCloud, Trash2, XCircle, AlertCircle, BookOpen, Layers } from "lucide-react";
import { useAuth, useLogin } from "@/hooks/use-auth";
import { useDocuments, useUploadDocument, useDeleteDocument } from "@/hooks/use-documents";
import { YEARS, getBranchesForYear } from "./Home";
import type { Document } from "@shared/schema";

export default function Admin() {
  const { data: user, isLoading: isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user?.authenticated) {
    return <LoginView />;
  }

  return <DashboardView />;
}

// ==========================================
// LOGIN VIEW
// ==========================================
function LoginView() {
  const loginMutation = useLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ username, password });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 premium-shadow border border-border"
      >
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8" />
        </div>
        
        <h2 className="text-2xl font-black text-center text-foreground mb-2">دخول الأساتذة</h2>
        <p className="text-center text-muted-foreground font-medium mb-8">
          يرجى إدخال بيانات الدخول للوصول إلى لوحة التحكم
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-foreground">اسم المستخدم</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-border bg-black/5 text-foreground focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              dir="ltr"
              placeholder="username"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-foreground">كلمة المرور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-border bg-black/5 text-foreground focus:outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
              dir="ltr"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full py-4 mt-4 bg-gradient-to-l from-primary to-primary/80 text-white font-bold rounded-xl premium-shadow hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300"
          >
            {loginMutation.isPending ? "جاري الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// ==========================================
// DASHBOARD VIEW
// ==========================================
function DashboardView() {
  const [activeTab, setActiveTab] = useState<'upload' | 'manage'>('manage');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground">لوحة تحكم الأساتذة</h1>
          <p className="text-muted-foreground font-medium mt-1">إدارة الملفات والدروس الخاصة بالطلبة</p>
        </div>

        <div className="flex bg-black/5 p-1.5 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 sm:flex-none px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${
              activeTab === 'manage' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            إدارة الملفات
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 sm:flex-none px-6 py-2.5 text-sm font-bold rounded-xl transition-all ${
              activeTab === 'upload' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            رفع ملف جديد
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'upload' ? (
          <motion.div key="upload" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <UploadForm onSuccess={() => setActiveTab('manage')} />
          </motion.div>
        ) : (
          <motion.div key="manage" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <ManageDocuments />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// UPLOAD FORM
// ==========================================
function UploadForm({ onSuccess }: { onSuccess: () => void }) {
  const uploadMutation = useUploadDocument();
  const [selectedYear, setSelectedYear] = useState<string>('');
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    uploadMutation.mutate(formData, {
      onSuccess: () => {
        (e.target as HTMLFormElement).reset();
        setSelectedYear('');
        onSuccess();
      }
    });
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 border border-border premium-shadow max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8 border-b border-border/50 pb-6">
        <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
          <UploadCloud className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">رفع ملف أو صورة</h2>
          <p className="text-sm font-medium text-muted-foreground">صيغ الملفات المدعومة: PDF أو صور (JPG, PNG)</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-bold text-foreground">عنوان الملف <span className="text-destructive">*</span></label>
          <input
            type="text"
            name="title"
            required
            className="w-full px-5 py-4 rounded-2xl border-2 border-border bg-white text-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-semibold"
            placeholder="مثال: ملخص وحدة الميكانيك"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              المستوى الدراسي <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <select
                name="year"
                required
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-5 py-4 appearance-none rounded-2xl border-2 border-border bg-white text-foreground font-semibold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all cursor-pointer"
              >
                <option value="">-- اختر السنة --</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">▼</div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              الشعبة <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <select
                name="branch"
                required
                disabled={!selectedYear}
                className="w-full px-5 py-4 appearance-none rounded-2xl border-2 border-border bg-white text-foreground font-semibold focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all cursor-pointer disabled:bg-black/5 disabled:cursor-not-allowed"
              >
                <option value="">-- اختر الشعبة --</option>
                {getBranchesForYear(selectedYear).map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">▼</div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-foreground">اختر الملف <span className="text-destructive">*</span></label>
          <div className="relative">
            <input
              type="file"
              name="file"
              required
              accept=".pdf,image/*"
              className="block w-full text-foreground
                file:me-4 file:py-3 file:px-6
                file:rounded-xl file:border-0
                file:text-sm file:font-bold
                file:bg-primary/10 file:text-primary
                hover:file:bg-primary/20
                cursor-pointer
                border-2 border-dashed border-border rounded-2xl p-2
                transition-all duration-200 focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploadMutation.isPending}
          className="w-full py-4 mt-4 flex items-center justify-center gap-2 bg-gradient-to-l from-primary to-primary/80 text-white font-bold rounded-xl premium-shadow hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300"
        >
          <UploadCloud className="w-5 h-5" />
          {uploadMutation.isPending ? "جاري الرفع..." : "رفع الملف"}
        </button>
      </form>
    </div>
  );
}

// ==========================================
// MANAGE DOCUMENTS
// ==========================================
function ManageDocuments() {
  const { data: documents, isLoading } = useDocuments();
  const deleteMutation = useDeleteDocument();

  // Simple state for a confirmation dialog
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, {
        onSuccess: () => setDeleteId(null)
      });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white border border-border/50 rounded-2xl p-6 h-32 animate-pulse shadow-sm"></div>
        ))}
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <div className="text-center py-24 bg-white border-2 border-dashed border-border rounded-3xl">
        <FileText className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-foreground">لا توجد ملفات مرفوعة</h3>
        <p className="text-muted-foreground mt-2 font-medium">ابدأ برفع الملفات ليتمكن الطلبة من رؤيتها.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {documents.map(doc => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white border border-border/50 rounded-3xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="bg-primary/10 text-primary w-12 h-12 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <button
                  onClick={() => setDeleteId(doc.id)}
                  className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center hover:bg-destructive hover:text-white transition-colors"
                  title="حذف الملف"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <h3 className="font-bold text-lg text-foreground mb-3 line-clamp-2">{doc.title}</h3>
              
              <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-border/50">
                <span className="text-xs font-semibold px-2 py-1 bg-black/5 text-muted-foreground rounded-md">
                  {doc.year}
                </span>
                <span className="text-xs font-semibold px-2 py-1 bg-black/5 text-muted-foreground rounded-md">
                  {doc.branch}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full premium-shadow border border-border"
          >
            <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-center text-foreground mb-2">تأكيد الحذف</h3>
            <p className="text-center text-muted-foreground font-medium mb-8">
              هل أنت متأكد من رغبتك في حذف هذا الملف؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-3 bg-black/5 hover:bg-black/10 text-foreground font-bold rounded-xl transition-colors"
                disabled={deleteMutation.isPending}
              >
                إلغاء
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-3 bg-destructive hover:bg-destructive/90 text-white font-bold rounded-xl premium-shadow hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? "جاري الحذف..." : "نعم، احذف"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
