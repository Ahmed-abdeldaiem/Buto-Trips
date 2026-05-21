import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Plane, 
  Car, 
  ShieldCheck, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  Calendar, 
  MessageCircle, 
  Mail,
  Copy,
  Check,
  Eye, 
  Edit,
  MoreVertical,
  ChevronDown,
  Info,
  Trash2,
  X,
  Package,
  Download,
  Trees
} from "lucide-react";
import { Supplier, Program } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";

interface SuppliersViewProps {
  data: Supplier[];
  programs: Program[];
  onEdit: (supplier: Supplier) => void;
}

export default function SuppliersView({ data, programs, onEdit }: SuppliersViewProps) {
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [locationFilter, setLocationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "location">("name");

  // Dynamic Filter Options
  const uniqueLocations = Array.from(new Set(data.map(s => s.location).filter(Boolean))).sort();
  const uniqueTypes = Array.from(new Set(data.flatMap(s => {
    const types = [];
    if (s.type) types.push(s.type);
    if (s.serviceTypes) types.push(...s.serviceTypes);
    return types;
  }))).filter(Boolean).sort();

  const toggleType = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const filteredData = data.filter(s => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      (s.name || "").toLowerCase().includes(searchLower) || 
      (s.location || "").toLowerCase().includes(searchLower) ||
      (s.phone || "").toLowerCase().includes(searchLower) ||
      (s.email || "").toLowerCase().includes(searchLower);
    
    const matchesType = selectedTypes.length === 0 || 
      selectedTypes.some(t => s.type === t || s.serviceTypes?.includes(t));
    
    const matchesLocation = !locationFilter || locationFilter === "كل المواقع" || (s.location || "") === locationFilter;
    const matchesStatus = !statusFilter || statusFilter === "كل الحالات" || (statusFilter === "موثق" ? s.verified : true);
    
    return matchesSearch && matchesType && matchesLocation && matchesStatus;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortBy === "name") {
      return (a.name || "").localeCompare(b.name || "", "ar");
    }
    if (sortBy === "location") {
      const locA = a.location || "";
      const locB = b.location || "";
      // Primary sort by location, secondary by name
      const locCompare = locA.localeCompare(locB, "ar");
      return locCompare !== 0 ? locCompare : (a.name || "").localeCompare(b.name || "", "ar");
    }
    return 0;
  });

  const travelAgencies = data.filter(s => s.serviceTypes?.includes('برامج سياحية') || s.type === 'شركة سياحة').length;
  const limoServices = data.filter(s => s.serviceTypes?.includes('ليموزين') || s.serviceTypes?.includes('انتقالات') || s.type === 'خدمات ليموزين').length;

  const handleDelete = async (id: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, "suppliers", id));
      setSupplierToDelete(null);
      alert("تم حذف المورد بنجاح");
    } catch (error: any) {
      console.error("Delete Error:", error);
      if (error.message.includes("permission")) {
        alert("فشل الحذف: ليس لديك الصلاحيات الكافية لمسح هذا العنصر.");
      } else {
        alert("حدث خطأ غير متوقع أثناء الحذف. يرجى المحاولة لاحقاً.");
      }
      try {
        handleFirestoreError(error, OperationType.DELETE, `suppliers/${id}`);
      } catch (e) {
        // Error already handled with alert
      }
    }
  };

  const handleExport = () => {
    if (data.length === 0) {
      alert("لا يوجد بيانات لتصديرها");
      return;
    }
    
    const headers = ["الاسم", "الموقع", "الهاتف", "البريد الإلكتروني", "النوع", "موثق"];
    const csvRows = data.map(s => {
      const row = [
        s.name,
        s.location,
        s.phone,
        s.email || "",
        s.type || (s.serviceTypes ? s.serviceTypes[0] : "مورد"),
        s.verified ? "نعم" : "لا"
      ].map(field => `"${String(field || "").replace(/"/g, '""')}"`);
      return row.join(",");
    });

    const csvContent = "\ufeff" + [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `قائمة_الموردين_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      {/* Summary Grid */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SummaryCard 
          label="إجمالي الموردين" 
          value={data.length.toString()} 
          icon={Users} 
          color="bg-primary text-white shadow-primary/20" 
          delay={0.1}
        />
        <SummaryCard 
          label="شركات سياحة" 
          value={travelAgencies.toString()} 
          icon={Plane} 
          color="bg-white text-on-surface border border-outline-variant/10" 
          delay={0.2}
          iconColor="bg-primary-container/10 text-primary-container"
        />
        <SummaryCard 
          label="ليموزين ونقل" 
          value={limoServices.toString()} 
          icon={Car} 
          color="bg-white text-on-surface border border-outline-variant/10" 
          delay={0.3}
          iconColor="bg-secondary-container/10 text-secondary-container"
        />
        <SummaryCard 
          label="توثيق البيانات" 
          value="100%" 
          icon={ShieldCheck} 
          color="bg-white text-on-surface border border-outline-variant/10" 
          delay={0.4}
          iconColor="bg-tertiary-container/10 text-tertiary"
        />
      </section>

      {/* Advanced Filters */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-surface-container-low p-6 rounded-[2.5rem] border border-surface-container-high space-y-6"
      >
        <div className="relative w-full">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
          <input 
            className="w-full bg-white border border-outline-variant/20 h-14 pr-12 pl-4 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all shadow-sm"
            placeholder="ابحث باسم المورد، الموقع، أو رقم الهاتف..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <Filter className="text-primary w-5 h-5" />
            <span className="font-black text-on-surface text-sm uppercase tracking-widest">تصفية:</span>
          </div>
          
          <div className="flex-1 w-full overflow-hidden">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 px-1">
              <button 
                onClick={() => setSelectedTypes([])}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${selectedTypes.length === 0 ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white text-outline border-outline-variant/20 hover:border-primary/40'}`}
              >
                كل الأنواع
              </button>
              {uniqueTypes.map(type => (
                <button 
                  key={type}
                  onClick={() => toggleType(type)}
                  className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${selectedTypes.includes(type) ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white text-outline border-outline-variant/20 hover:border-primary/40'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          <FilterSelect 
            value={locationFilter}
            onChange={setLocationFilter}
            options={["كل المواقع", ...uniqueLocations]} 
            icon={MapPin}
            label="الموقع"
          />
          <FilterSelect 
            value={statusFilter}
            onChange={setStatusFilter}
            options={["كل الحالات", "موثق"]} 
            icon={ShieldCheck}
            label="الحالة"
          />
          <FilterSelect 
            value={sortBy}
            onChange={(v: "name" | "location") => setSortBy(v)}
            options={["الاسم", "الموقع"]}
            optionsMap={{ "الاسم": "name", "الموقع": "location" }}
            icon={ChevronDown}
            label="ترتيب حسب"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button 
              onClick={() => { setSearchQuery(""); setSelectedTypes([]); setLocationFilter(""); setStatusFilter(""); setSortBy("name"); }}
              className="flex-1 sm:flex-none font-black text-primary hover:bg-primary/5 px-6 py-3 rounded-2xl transition-all active:scale-95 text-[10px] uppercase tracking-widest border border-primary/10"
            >
              إعادة ضبط الفلاتر
            </button>
            <button 
              onClick={handleExport}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 font-black bg-surface-container-highest text-on-surface px-6 py-3 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-sm text-[10px] uppercase tracking-widest group"
            >
              <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
              تصدير البيانات
            </button>
          </div>

          <div className="text-[10px] font-black text-outline uppercase tracking-widest opacity-60">
            تم العثور على {filteredData.length} مورد
          </div>
        </div>
      </motion.section>

      {/* Suppliers Grid */}
      {sortedData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
          {sortedData.map((supplier, idx) => (
            <SupplierCard 
              key={supplier.id} 
              supplier={supplier} 
              programs={programs.filter(p => p.supplierId === supplier.id)}
              delay={0.05 * (idx + 1)}
              onEdit={onEdit}
              onDelete={() => setSupplierToDelete(supplier)}
              onViewPrograms={(s) => setSelectedSupplier(s)}
            />
          ))}
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-low/50 py-24 rounded-[3rem] border border-dashed border-outline-variant/30 flex flex-col items-center justify-center text-center space-y-6"
        >
          <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center">
            <Search className="w-10 h-10 text-outline-variant" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-black text-on-surface">لم يتم العثور على نتائج</h3>
            <p className="text-on-surface-variant font-medium max-w-sm mx-auto">
              لم نجد أي موردين يطابقون معايير البحث الحالية. حاول تغيير الفلاتر أو كلمة البحث.
            </p>
          </div>
          <button 
            onClick={() => { setSearchQuery(""); setSelectedTypes([]); setLocationFilter(""); setStatusFilter(""); }}
            className="px-8 h-12 rounded-2xl bg-primary text-white font-black text-sm uppercase tracking-widest hover:scale-105 transition-all active:scale-95 shadow-lg shadow-primary/20"
          >
            إعادة ضبط البحث
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {selectedSupplier && (
          <SupplierProgramsModal 
            supplier={selectedSupplier}
            programs={programs.filter(p => p.supplierId === selectedSupplier.id)}
            onClose={() => setSelectedSupplier(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {supplierToDelete && (
          <DeleteConfirmationModal 
            supplier={supplierToDelete}
            onConfirm={() => handleDelete(supplierToDelete.id)}
            onClose={() => setSupplierToDelete(null)}
          />
        )}
      </AnimatePresence>

      {/* Pagination Container */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 pb-20 border-t border-outline-variant/10">
        <p className="text-outline font-bold text-xs uppercase tracking-widest opacity-60">
          عرض 1-{filteredData.length} من أصل {filteredData.length} مورد
        </p>
        <div className="flex items-center gap-2">
          {/* Mock Pagination */}
          <button className="w-10 h-10 rounded-xl border border-outline-variant/20 flex items-center justify-center text-outline hover:bg-surface-container-high transition-all">{"<"}</button>
          <button className="w-10 h-10 rounded-xl bg-primary text-white font-black text-sm">1</button>
          <button className="w-10 h-10 rounded-xl border border-outline-variant/20 font-black text-sm text-on-surface hover:bg-surface-container-high transition-all">2</button>
          <button className="w-10 h-10 rounded-xl border border-outline-variant/20 font-black text-sm text-on-surface hover:bg-surface-container-high transition-all">3</button>
          <button className="w-10 h-10 rounded-xl border border-outline-variant/20 flex items-center justify-center text-outline hover:bg-surface-container-high transition-all">{">"}</button>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, color, delay, iconColor }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className={`p-6 rounded-[2rem] flex flex-col justify-between h-40 shadow-xl shadow-black/5 hover:-translate-y-1 transition-all duration-300 ${color}`}
    >
      <p className="text-[10px] font-black uppercase tracking-[2px] opacity-70">{label}</p>
      <div className="flex items-end justify-between">
        <span className="text-4xl font-black tracking-tighter">{value}</span>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconColor || "bg-white/20"}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
}

function FilterSelect({ options, optionsMap, icon: Icon, value, onChange, label }: any) {
  return (
    <div className="relative group">
      {label && (
        <span className="absolute -top-2 right-4 bg-white px-2 text-[9px] font-black text-outline uppercase tracking-widest z-10">
          {label}
        </span>
      )}
      <select 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-12 bg-white rounded-2xl px-6 pr-10 border border-outline-variant/20 focus:ring-2 focus:ring-primary/20 appearance-none font-bold text-on-surface text-sm transition-all shadow-sm cursor-pointer"
      >
        {options.map((opt: string) => (
          <option key={opt} value={optionsMap ? optionsMap[opt] : opt}>
            {opt}
          </option>
        ))}
      </select>
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-outline w-4 h-4 group-focus-within:text-primary transition-colors" />
    </div>
  );
}

function SupplierCard({ supplier, programs, delay, onEdit, onDelete, onViewPrograms }: any) {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const activeProgramsCount = programs?.length || 0;
  
  // Use the callback
  const handleViewDetails = () => {
    if (onViewPrograms) onViewPrograms(supplier);
  };

  const copyToClipboard = (text: string, type: 'phone' | 'email') => {
    navigator.clipboard.writeText(text);
    if (type === 'phone') {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } else {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="bg-white rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 border border-outline-variant/10 flex flex-col"
    >
      {/* Card Header/Image Area */}
      <div className="h-44 relative overflow-hidden">
        <img 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
          src={supplier.image || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop"} 
          alt={supplier.name} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        {supplier.verified && (
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
            <ShieldCheck className="text-primary w-3.5 h-3.5" />
            <span className="text-[10px] font-black text-on-surface uppercase tracking-widest">موثق</span>
          </div>
        )}
        
        <div className="absolute bottom-4 right-6">
          <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
            (supplier.type === "شركة سياحة" || supplier.serviceTypes?.includes('برامج سياحية')) ? "bg-primary-container text-on-primary-container" : "bg-secondary-container text-white"
          }`}>
            {supplier.type || supplier.serviceTypes?.[0] || 'مورد'}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-8 flex-1 flex flex-col space-y-6">
        <div>
          <h3 className="text-xl font-black text-on-surface mb-1 group-hover:text-primary transition-colors leading-tight">{supplier.name}</h3>
          <div className="flex items-center gap-2 text-outline font-bold text-[10px]">
            <MapPin className="w-3 h-3 text-primary-container" />
            <span className="uppercase tracking-widest">{supplier.location}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between group/contact">
            <div className="flex items-center gap-3 text-on-surface-variant group/info">
              <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center transition-colors group-hover/info:bg-primary/10">
                <Phone className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="font-black text-sm tracking-wider" dir="ltr">{supplier.phone}</span>
            </div>
            <button 
              onClick={() => copyToClipboard(supplier.phone, 'phone')}
              className={`p-2 rounded-lg transition-all ${copiedPhone ? 'bg-primary/10 text-primary' : 'hover:bg-primary/10 text-outline opacity-0 group-hover/contact:opacity-100'}`}
              title="نسخ رقم الهاتف"
            >
              {copiedPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {supplier.email && (
            <div className="flex items-center justify-between group/contact">
              <div className="flex items-center gap-3 text-on-surface-variant group/info">
                <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center transition-colors group-hover/info:bg-primary/10">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="font-bold text-xs truncate max-w-[150px]" title={supplier.email}>
                  {supplier.email}
                </span>
              </div>
              <button 
                onClick={() => copyToClipboard(supplier.email || "", 'email')}
                className={`p-2 rounded-lg transition-all ${copiedEmail ? 'bg-primary/10 text-primary' : 'hover:bg-primary/10 text-outline opacity-0 group-hover/contact:opacity-100'}`}
                title="نسخ البريد الإلكتروني"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between group/programs">
            <div className="flex items-center gap-3 text-on-surface-variant">
              <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center transition-colors group-hover/programs:bg-primary/10">
                <Package className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="font-bold text-xs">
                {activeProgramsCount} {activeProgramsCount === 1 ? 'برنامج متاح' : 'برامج متاحة'}
              </span>
            </div>
            {activeProgramsCount > 0 && (
              <button 
                onClick={handleViewDetails}
                className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline transition-all active:scale-95"
              >
                عرض الكل
              </button>
            )}
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center gap-3 pt-6 border-t border-outline-variant/10 mt-auto">
          <button 
            onClick={handleViewDetails}
            className="flex-1 h-12 rounded-2xl bg-surface-container-high text-primary font-black text-xs hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2 uppercase tracking-widest group/btn"
          >
            <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
            <span>البرامج</span>
          </button>
          <button 
            onClick={() => onEdit(supplier)}
            className="p-3 rounded-xl bg-surface-container text-on-surface-variant hover:bg-secondary-container hover:text-white transition-all flex items-center justify-center group/btn"
          >
            <Edit className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
          </button>
          <button 
            onClick={() => onDelete(supplier.id)}
            title="مسح المورد"
            className="px-4 py-3 rounded-xl bg-error/10 text-error hover:bg-error hover:text-white transition-all flex items-center justify-center gap-2 group/btn border border-error/20"
          >
            <Trash2 className="w-4 h-4" />
            <span className="text-xs font-black">مسح</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function SupplierProgramsModal({ supplier, programs, onClose }: { supplier: Supplier, programs: Program[], onClose: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-4xl max-h-[85vh] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 bg-surface-container-high border-b border-outline-variant/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-on-surface">برامج {supplier.name}</h3>
              <p className="text-[10px] font-bold text-outline uppercase tracking-widest leading-none mt-1">عرض جميع البرامج المتاحة لهذا المورد</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-2xl bg-surface-container-highest text-on-surface-variant hover:bg-error hover:text-white transition-all flex items-center justify-center shadow-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {programs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center">
                <Search className="w-8 h-8 text-outline/30" />
              </div>
              <p className="font-black text-on-surface-variant">لا توجد برامج مسجلة لهذا المورد حتى الآن</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {programs.map((program) => (
                <div key={program.id} className="flex items-center justify-between p-5 rounded-2xl bg-surface-container-low border border-outline-variant/5 hover:border-primary/20 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      program.category === 'عمرة' ? 'bg-primary/10 text-primary' : 
                      program.category === 'سياحة داخلية' ? 'bg-secondary/10 text-secondary' : 
                      'bg-tertiary/10 text-tertiary'
                    }`}>
                      {program.category === 'عمرة' ? <Plane className="w-5 h-5" /> : 
                       program.category === 'سياحة داخلية' ? <Trees className="w-5 h-5" /> : 
                       <Car className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-black text-on-surface group-hover:text-primary transition-colors text-sm">{program.nameAr}</h4>
                      <p className="text-[10px] font-bold text-outline uppercase tracking-widest leading-none mt-1">{program.category} • {program.days} يوم • {program.startCity}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8">
                    <div className="text-left hidden sm:block">
                      <span className="block font-black text-primary text-sm tracking-tighter">{program.price.toLocaleString()} ج.م</span>
                      <span className="block text-[8px] font-bold text-outline uppercase tracking-widest text-right">السعر</span>
                    </div>
                    
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-outline-variant/10 shadow-sm min-w-[80px] justify-center">
                      <div className={`w-1.5 h-1.5 rounded-full ${program.status === 'active' ? 'bg-primary animate-pulse' : 'bg-outline-variant'}`} />
                      <span className="text-[10px] font-black text-primary uppercase tracking-[1px]">
                        {program.status === 'active' ? 'نشط' : 'مسودة'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function DeleteConfirmationModal({ supplier, onConfirm, onClose }: { supplier: Supplier, onConfirm: () => void, onClose: () => void }) {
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
          هل أنت متأكد من حذف المورد <span className="text-primary font-black">"{supplier.name}"</span>؟ 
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

