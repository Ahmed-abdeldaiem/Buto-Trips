import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plane, 
  Trees,
  Car,
  Search, 
  Filter, 
  Eye, 
  Edit, 
  ChevronRight, 
  ChevronLeft,
  Trash2,
  MoreVertical,
  Layers,
  LayoutGrid,
  Star,
  X,
  SlidersHorizontal
} from "lucide-react";
import { Program } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";

interface ProgramsViewProps {
  data: Program[];
  onEdit: (program: Program) => void;
  onView: (program: Program) => void;
}

export default function ProgramsView({ data, onEdit, onView }: ProgramsViewProps) {
  const [programToDelete, setProgramToDelete] = useState<Program | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState<string>("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // Advanced filters
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minDays, setMinDays] = useState("");
  const [maxDays, setMaxDays] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("");
  const [transportFilter, setTransportFilter] = useState("");

  const uniqueDestinations = Array.from(new Set(data.map(p => p.destination).filter(Boolean))).sort();
  const uniqueTransportTypes = Array.from(new Set(data.map(p => p.transportType).filter(Boolean))).sort();
  const uniqueDurations = Array.from(new Set(data.map(p => p.days).filter(Boolean))).sort((a, b) => (a || 0) - (b || 0));

  const filteredData = data.filter(p => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      (p.nameAr || "").toLowerCase().includes(searchLower) || 
      (p.nameEn || "").toLowerCase().includes(searchLower) ||
      (p.supplier || "").toLowerCase().includes(searchLower);
    
    const matchesCategory = !categoryFilter || p.category === categoryFilter;
    const matchesStatus = !statusFilter || p.status === statusFilter;
    const matchesDuration = !durationFilter || durationFilter === "all" || p.days?.toString() === durationFilter;
    
    const matchesPrice = (!minPrice || p.price >= Number(minPrice)) && (!maxPrice || p.price <= Number(maxPrice));
    const matchesDaysRange = (!minDays || (p.days || 0) >= Number(minDays)) && (!maxDays || (p.days || 0) <= Number(maxDays));
    const matchesDestination = !destinationFilter || p.destination === destinationFilter;
    const matchesTransport = !transportFilter || p.transportType === transportFilter;
    
    return matchesSearch && matchesCategory && matchesStatus && matchesDuration && matchesPrice && matchesDaysRange && matchesDestination && matchesTransport;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setStatusFilter("");
    setDurationFilter("");
    setMinPrice("");
    setMaxPrice("");
    setMinDays("");
    setMaxDays("");
    setDestinationFilter("");
    setTransportFilter("");
  };

  const umrahCount = data.filter(p => p.category === 'عمرة').length;
  const domesticCount = data.filter(p => p.category === 'سياحة داخلية').length;
  const limoCount = data.filter(p => p.category === 'ليموزين').length;

  const handleDelete = async (id: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, "programs", id));
      setProgramToDelete(null);
      alert("تم حذف البرنامج بنجاح");
    } catch (error: any) {
      console.error("Delete Error:", error);
      if (error.message.includes("permission")) {
        alert("فشل الحذف: ليس لديك الصلاحيات الكافية لمسح هذا العنصر.");
      } else {
        alert("حدث خطأ غير متوقع أثناء الحذف. يرجى المحاولة لاحقاً.");
      }
      try {
        handleFirestoreError(error, OperationType.DELETE, `programs/${id}`);
      } catch (e) {
        // Alerted
      }
    }
  };

  return (
    <div className="space-y-10">
      {/* Quick Stats Bento Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ProgramStatCard 
          label="العمرة" 
          value={umrahCount.toString()} 
          icon={Plane} 
          color="bg-primary-fixed text-on-primary-fixed" 
          delay={0.1}
        />
        <ProgramStatCard 
          label="سياحة داخلية" 
          value={domesticCount.toString()} 
          icon={Trees} 
          color="bg-secondary-fixed text-on-secondary-fixed" 
          delay={0.2}
        />
        <ProgramStatCard 
          label="الليموزين" 
          value={limoCount.toString()} 
          icon={Car} 
          color="bg-tertiary-fixed text-on-tertiary-fixed" 
          delay={0.3}
        />
      </section>

      {/* Filters Section */}
      <div className="space-y-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-low p-6 rounded-[2rem] flex flex-col lg:flex-row items-center gap-4 border border-outline-variant/10 shadow-sm"
        >
          <div className="relative flex-grow w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
            <input 
              className="w-full bg-surface-container-lowest border-none h-14 pr-12 pl-4 rounded-2xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold placeholder:text-outline-variant shadow-sm transition-all" 
              placeholder="ابحث باسم البرنامج أو المورد..." 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap lg:flex-nowrap gap-4 w-full lg:w-auto">
            <button 
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`flex-1 lg:flex-none h-14 px-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95 border-2 ${
                showAdvanced ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-surface-container-lowest text-on-surface border-outline-variant/5 hover:border-primary/20'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              فلاتر متقدمة
            </button>

            <button 
              onClick={resetFilters}
              className="flex-1 lg:flex-none bg-surface-container-lowest text-outline-variant h-14 px-10 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:text-error hover:bg-error/5 transition-all active:scale-95 group"
            >
              <Filter className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
              إعادة ضبط
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/10 shadow-inner grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">الفئة</label>
                  <select 
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <option value="">كل الفئات</option>
                    <option value="عمرة">عمرة</option>
                    <option value="سياحة داخلية">داخلية</option>
                    <option value="ليموزين">ليموزين</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">الحالة</label>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <option value="">كل الحالات</option>
                    <option value="active">نشط</option>
                    <option value="draft">مسودة</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">الوجهة</label>
                  <select 
                    value={destinationFilter}
                    onChange={(e) => setDestinationFilter(e.target.value)}
                    className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <option value="">كل الوجهات</option>
                    {uniqueDestinations.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">وسيلة النقل</label>
                  <select 
                    value={transportFilter}
                    onChange={(e) => setTransportFilter(e.target.value)}
                    className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <option value="">كل الوسائل</option>
                    {uniqueTransportTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">المدة (أيام)</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="من"
                      value={minDays}
                      onChange={(e) => setMinDays(e.target.value)}
                      className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm"
                    />
                    <input 
                      type="number" 
                      placeholder="إلى"
                      value={maxDays}
                      onChange={(e) => setMaxDays(e.target.value)}
                      className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-outline uppercase tracking-widest mr-2">السعر</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="من"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm"
                    />
                    <input 
                      type="number" 
                      placeholder="إلى"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full bg-surface-container-lowest border-none h-12 px-4 rounded-xl focus:ring-2 focus:ring-primary/40 text-on-surface font-bold text-xs shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Data Table Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-outline-variant/10"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-surface-container-high/50 text-on-surface-variant">
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">رقم البرنامج</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">اسم البرنامج</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">المورد</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">الفئة</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">وسيلة النقل</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">المدة</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">السعر</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">التقييم</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px]">الحالة</th>
                <th className="py-6 px-8 font-black text-[10px] uppercase tracking-[2px] text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredData.map((program, idx) => (
                <tr key={program.id} className="hover:bg-primary/5 transition-colors group">
                  <td className="py-6 px-8 font-mono text-primary font-black text-xs tracking-tighter">
                    PRG-{100 + idx}
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex flex-col">
                      <span className="text-on-surface font-black text-sm group-hover:text-primary transition-colors">{program.nameAr}</span>
                      <span className="text-outline text-[10px] font-bold tracking-widest uppercase opacity-60 mt-0.5">{program.nameEn}</span>
                    </div>
                  </td>
                  <td className="py-6 px-8 font-bold text-on-surface-variant text-sm tracking-tight">{program.supplier}</td>
                  <td className="py-6 px-8">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
                      program.category === 'عمرة' ? 'bg-primary-fixed text-on-primary-fixed' :
                      program.category === 'سياحة داخلية' ? 'bg-secondary-fixed text-on-secondary-fixed' :
                      'bg-tertiary-fixed text-on-tertiary-fixed'
                    }`}>
                      {program.category}
                    </span>
                  </td>
                  <td className="py-6 px-8">
                    <span className="text-on-surface font-bold text-sm tracking-tight">{program.transportType || "غير محدد"}</span>
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex flex-col">
                      <span className="text-on-surface font-black text-sm">{program.days || '-'} يوم</span>
                      <span className="text-outline text-[10px] font-bold tracking-widest uppercase opacity-60 mt-0.5">{program.nights || '-'} ليلة</span>
                    </div>
                  </td>
                  <td className="py-6 px-8 font-black text-on-surface text-base tracking-tighter">
                    {program.price.toLocaleString()} <span className="text-[10px] font-bold">ج.م</span>
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex items-center gap-1.5">
                      <Star className={`w-3.5 h-3.5 ${program.rating ? 'text-amber-400 fill-amber-400' : 'text-outline-variant/30'}`} />
                      <span className="text-sm font-black text-on-surface">{program.rating || "0.0"}</span>
                      <span className="text-[10px] font-bold text-outline-variant/60">({program.ratingCount || 0})</span>
                    </div>
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-[2px]">
                      <div className={`w-1.5 h-1.5 rounded-full ${program.status === 'active' ? 'bg-primary animate-pulse' : 'bg-outline-variant'}`} />
                      {program.status === 'active' ? 'نشـط' : 'مسودة'}
                    </div>
                  </td>
                  <td className="py-6 px-8">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => onView(program)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-on-surface/40 hover:bg-primary hover:text-white transition-all shadow-sm"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onEdit(program)}
                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-on-surface/40 hover:bg-secondary hover:text-white transition-all shadow-sm"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setProgramToDelete(program)}
                        title="مسح البرنامج"
                        className="px-4 h-10 flex items-center justify-center gap-2 rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all shadow-sm border border-error/20"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase">مسح</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-8 bg-surface-container-low/30 border-t border-outline-variant/10 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-black text-outline uppercase tracking-[2px]">عرض 1-{filteredData.length} من أصل {filteredData.length} برنامج</p>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white font-black text-xs shadow-lg shadow-primary/30">1</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all font-black text-xs">2</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all font-black text-xs">3</button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {programToDelete && (
          <DeleteConfirmationModal 
            program={programToDelete}
            onConfirm={() => handleDelete(programToDelete.id)}
            onClose={() => setProgramToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DeleteConfirmationModal({ program, onConfirm, onClose }: { program: Program, onConfirm: () => void, onClose: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[110] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-6">
          <Trash2 className="w-10 h-10 text-error" />
        </div>
        
        <h3 className="text-2xl font-black text-on-surface mb-2">تأكيد الحذف</h3>
        <p className="text-on-surface-variant font-medium mb-8 leading-relaxed text-right" dir="rtl">
          هل أنت متأكد من حذف البرنامج <span className="text-primary font-black">"{program.nameAr}"</span>؟ 
          <br />هذا الإجراء سيقوم بمسح كافة البيانات ولا يمكن التراجع عنه.
        </p>

        <div className="flex flex-col gap-3">
          <button 
            onClick={onConfirm}
            className="w-full h-14 rounded-2xl bg-error text-white font-black text-sm uppercase tracking-widest hover:bg-error/90 transition-all shadow-lg shadow-error/20 active:scale-[0.98]"
          >
            تأكيد الحذف النهائي
          </button>
          <button 
            onClick={onClose}
            className="w-full h-14 rounded-2xl bg-surface-container-highest text-on-surface-variant font-black text-sm uppercase tracking-widest hover:bg-surface-container-high transition-all active:scale-[0.98]"
          >
            إلغاء العملية
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProgramStatCard({ label, value, icon: Icon, color, delay }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-surface-container-highest/50 border border-outline-variant/10 p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500 border-b-4 border-b-primary/20"
    >
      <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:scale-125 transition-transform duration-700 ease-out">
        <Icon className="w-32 h-32" />
      </div>
      
      <div className="flex justify-between items-start relative z-10">
        <div className="space-y-4">
          <p className="text-[10px] font-black text-outline uppercase tracking-[2px] leading-none mb-2 opacity-60">{label}</p>
          <h3 className="text-4xl font-black text-on-surface tracking-tighter leading-none">{value}</h3>
        </div>
        <div className={`p-4 rounded-[2rem] shadow-lg shadow-black/5 transform group-hover:rotate-12 transition-transform duration-500 ${color}`}>
          <Icon className="w-7 h-7" />
        </div>
      </div>
    </motion.div>
  );
}

