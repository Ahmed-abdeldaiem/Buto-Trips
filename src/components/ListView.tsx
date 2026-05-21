import React, { useState } from "react";
import { motion } from "motion/react";
import { Search, Filter, Eye, Edit, Trash2, CheckCircle2, MoreHorizontal, ChevronRight, ChevronLeft, Download } from "lucide-react";
import { Program, Booking, Supplier } from "../types";

interface ListViewProps {
  type: "programs" | "bookings" | "suppliers";
  data: any[];
}

export default function ListView({ type, data }: ListViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [durationFilter, setDurationFilter] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

  const uniqueDurations = type === "programs" 
    ? Array.from(new Set(data.map(p => p.days).filter(Boolean))).sort((a, b) => (a || 0) - (b || 0)) 
    : [];

  const getFilteredData = () => {
    let filtered = data.filter(item => {
      const searchLower = searchQuery.toLowerCase();
      let matchesSearch = false;
      let matchesCategory = true;
      let matchesStatus = true;
      let matchesDuration = true;

      if (type === "programs") {
        const p = item as Program;
        matchesSearch = 
          (p.nameAr || "").toLowerCase().includes(searchLower) || 
          (p.supplier || "").toLowerCase().includes(searchLower);
        matchesCategory = !categoryFilter || categoryFilter === "all" || p.category === categoryFilter;
        matchesStatus = !statusFilter || statusFilter === "all" || p.status === statusFilter;
        matchesDuration = !durationFilter || durationFilter === "all" || p.days?.toString() === durationFilter;
      } else if (type === "bookings") {
        const b = item as Booking;
        matchesSearch = 
          (b.client || "").toLowerCase().includes(searchLower) || 
          (b.program || "").toLowerCase().includes(searchLower) ||
          (b.id || "").toLowerCase().includes(searchLower);
        matchesStatus = !statusFilter || statusFilter === "all" || b.status === statusFilter;
      } else if (type === "suppliers") {
        const s = item as Supplier;
        matchesSearch = 
          (s.name || "").toLowerCase().includes(searchLower) || 
          (s.location || "").toLowerCase().includes(searchLower) ||
          (s.phone || "").toLowerCase().includes(searchLower);
        matchesCategory = !categoryFilter || categoryFilter === "all" || s.type === categoryFilter || s.serviceTypes?.includes(categoryFilter);
      }

      return matchesSearch && matchesCategory && matchesStatus && matchesDuration;
    });

    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  };

  const filteredData = getFilteredData();

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getHeaders = () => {
    switch (type) {
      case "programs":
        return [
          { label: "اسم البرنامج", key: "nameAr" },
          { label: "المورد", key: "supplier" },
          { label: "الفئة", key: "category" },
          { label: "المدة", key: "days" },
          { label: "السعر", key: "price" },
          { label: "الحالة", key: "status" },
          { label: "الإجراءات", key: null }
        ];
      case "bookings":
        return [
          { label: "العميل", key: "client" },
          { label: "البرنامج", key: "program" },
          { label: "التاريخ", key: "date" },
          { label: "المبلغ", key: "amount" },
          { label: "الحالة", key: "status" },
          { label: "الإجراءات", key: null }
        ];
      case "suppliers":
        return [
          { label: "اسم المورد", key: "name" },
          { label: "الموقع", key: "location" },
          { label: "النوع", key: "type" },
          { label: "التواصل", key: "phone" },
          { label: "التوثيق", key: "verified" },
          { label: "الإجراءات", key: null }
        ];
    }
  };

  const handleReset = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setStatusFilter("");
    setDurationFilter("");
    setSortConfig(null);
  };

  const handleExport = () => {
    if (filteredData.length === 0) return;
    const headers = getHeaders().filter(h => h.key !== null).map(h => h.label);
    const csvContent = "\ufeff" + [
      headers.join(","),
      ...filteredData.map(item => {
        if (type === "programs") {
          return [item.nameAr, item.supplier, item.category, item.price, item.status].join(",");
        } else if (type === "bookings") {
          return [item.client, item.program, item.date, item.amount, item.status].join(",");
        } else {
          return [item.name, item.location, item.type, item.phone, item.verified ? "Yes" : "No"].join(",");
        }
      })
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `export_${type}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Filters Area */}
      <div className="bg-surface-container-low p-6 rounded-[2rem] flex flex-col xl:flex-row items-center gap-4 border border-outline-variant/10">
        <div className="relative flex-grow w-full">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
          <input 
            className="w-full bg-white border-none h-14 pr-12 pl-4 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-outline-variant font-medium transition-all shadow-sm"
            placeholder={`البحث في ${type === 'programs' ? 'البرامج' : type === 'bookings' ? 'الحجوزات' : 'الموردين'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap md:flex-nowrap gap-4 w-full xl:w-auto">
          {type !== "bookings" && (
            <select 
              className="flex-1 xl:flex-none bg-white border-none h-14 px-6 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface font-black text-xs uppercase tracking-widest min-w-[160px] appearance-none shadow-sm cursor-pointer"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">كل {type === 'programs' ? 'الفئات' : 'الأنواع'}</option>
              {type === "programs" ? (
                <>
                  <option value="عمرة">عمرة</option>
                  <option value="سياحة داخلية">سياحة داخلية</option>
                  <option value="ليموزين">ليموزين</option>
                </>
              ) : (
                <>
                  <option value="شركة سياحة">شركة سياحة</option>
                  <option value="خدمات ليموزين">خدمات ليموزين</option>
                  <option value="خدمات طبية">خدمات طبية</option>
                </>
              )}
            </select>
          )}

          {type === "programs" && (
            <select 
              className="flex-1 xl:flex-none bg-white border-none h-14 px-6 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface font-black text-xs uppercase tracking-widest min-w-[140px] appearance-none shadow-sm cursor-pointer"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
            >
              <option value="">كل المدد</option>
              {uniqueDurations.map(d => (
                <option key={String(d)} value={String(d)}>{d} أيـام</option>
              ))}
            </select>
          )}

          {type !== "suppliers" && (
            <select 
              className="flex-1 xl:flex-none bg-white border-none h-14 px-6 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface font-black text-xs uppercase tracking-widest min-w-[140px] appearance-none shadow-sm cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">كل الحالات</option>
              {type === "programs" ? (
                <>
                  <option value="active">نشط</option>
                  <option value="draft">مسودة</option>
                </>
              ) : (
                <>
                  <option value="new">جديد</option>
                  <option value="confirmed">تم التأكيد</option>
                  <option value="cancelled">ملغي</option>
                </>
              )}
            </select>
          )}

          <div className="flex gap-2 w-full md:w-auto">
            <button 
              onClick={handleReset}
              className="flex-1 md:flex-none bg-surface-container-high text-on-surface-variant h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-all active:scale-95"
            >
              <Filter className="w-4 h-4" />
              إعادة ضبط
            </button>
            <button 
              onClick={handleExport}
              className="flex-1 md:flex-none bg-primary text-white h-14 px-8 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              تصدير
            </button>
          </div>
        </div>
      </div>

      {/* Table Area */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-outline-variant/10"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant">
                {getHeaders().map((header, idx) => (
                  <th 
                    key={idx} 
                    className={`py-6 px-8 font-black text-[10px] uppercase tracking-[2px] opacity-70 ${header.key ? 'cursor-pointer hover:text-primary transition-colors hover:opacity-100' : ''}`}
                    onClick={() => header.key && handleSort(header.key as string)}
                  >
                    <div className="flex items-center gap-2">
                      {header.label}
                      {header.key && sortConfig?.key === header.key && (
                        <span className="text-primary">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/5">
              {filteredData.map((item, idx) => (
                <tr key={idx} className="hover:bg-primary/5 transition-colors group">
                  {type === "programs" && <ProgramRow program={item} idx={idx} />}
                  {type === "bookings" && <BookingRow booking={item} />}
                  {type === "suppliers" && <SupplierRow supplier={item} />}
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={getHeaders().length} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-surface-container flex items-center justify-center">
                        <Search className="w-8 h-8 text-outline-variant" />
                      </div>
                      <p className="font-black text-on-surface-variant">لا توجد نتائج تطابق بحثك</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-8 bg-surface-container-low/30 border-t border-outline-variant/10 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-black text-outline uppercase tracking-[2px]">عرض 1-{filteredData.length} من أصل {filteredData.length} نتيجة</p>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </button>
            {[1, 2, 3].map(p => (
              <button key={p} className={`w-10 h-10 rounded-xl font-black text-xs transition-all ${p === 1 ? "bg-primary text-white shadow-md shadow-primary/20" : "bg-white text-on-surface hover:bg-primary/5"}`}>
                {p}
              </button>
            ))}
            <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-outline-variant/20 text-on-surface hover:bg-white transition-all shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ProgramRow({ program, idx }: { program: Program, idx: number }) {
  return (
    <>
      <td className="py-6 px-8">
        <div className="flex flex-col">
          <span className="text-on-surface font-black text-sm">{program.nameAr}</span>
          <span className="text-outline text-[10px] font-bold tracking-[1px] uppercase mt-0.5">PRG-{100 + idx}</span>
        </div>
      </td>
      <td className="py-6 px-8 font-bold text-sm text-on-surface-variant underline underline-offset-4 decoration-primary/20">{program.supplier}</td>
      <td className="py-6 px-8">
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
          program.category === 'عمرة' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'
        }`}>{program.category}</span>
      </td>
      <td className="py-6 px-8">
        <div className="flex flex-col">
          <span className="text-on-surface font-black text-sm">{program.days || '-'} يوم</span>
          <span className="text-outline text-[10px] font-bold tracking-widest uppercase opacity-60 mt-0.5">{program.nights || '-'} ليلة</span>
        </div>
      </td>
      <td className="py-6 px-8 font-black text-primary text-sm tracking-tighter">{program.price.toLocaleString()} ج.م</td>
      <td className="py-6 px-8">
        <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest">
          <div className={`w-1.5 h-1.5 rounded-full ${program.status === 'active' ? 'bg-primary animate-pulse' : 'bg-outline-variant'}`} />
          {program.status === 'active' ? 'نشط' : 'مسودة'}
        </div>
      </td>
      <td className="py-6 px-8">
        <div className="flex gap-2 justify-end">
          <ActionBtn icon={Eye} color="text-primary hover:bg-primary/10" />
          <ActionBtn icon={Edit} color="text-tertiary hover:bg-tertiary/10" />
          <ActionBtn icon={Trash2} color="text-secondary hover:bg-secondary/10" />
        </div>
      </td>
    </>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  const statusStyles: Record<string, string> = {
    confirmed: "bg-green-100 text-green-700",
    new: "bg-tertiary/10 text-tertiary",
    cancelled: "bg-surface-container-highest text-on-surface opacity-50"
  };

  const statusLabels: Record<string, string> = {
    confirmed: "تم التأكيد",
    new: "جديد",
    cancelled: "ملغي"
  };

  return (
    <>
      <td className="py-6 px-8">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center font-black text-primary text-xs shadow-sm">
            {booking.client[0]}
          </div>
          <div className="flex flex-col">
            <span className="font-black text-on-surface text-sm">{booking.client}</span>
            <span className="text-[10px] font-bold text-outline uppercase tracking-widest mt-0.5">{booking.id}</span>
          </div>
        </div>
      </td>
      <td className="py-6 px-8 font-bold text-on-surface-variant text-sm tracking-tight">{booking.program}</td>
      <td className="py-6 px-8 font-bold text-outline text-[10px] uppercase tracking-widest">{booking.date}</td>
      <td className="py-6 px-8 font-black text-primary text-sm tracking-tighter">{booking.amount.toLocaleString()} ج.م</td>
      <td className="py-6 px-8">
        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${statusStyles[booking.status]}`}>
          {statusLabels[booking.status]}
        </span>
      </td>
      <td className="py-6 px-8">
        <div className="flex gap-2 justify-end">
          <ActionBtn icon={MoreHorizontal} color="text-on-surface/40 hover:bg-surface-container-high" />
        </div>
      </td>
    </>
  );
}

function SupplierRow({ supplier }: { supplier: Supplier }) {
  return (
    <>
      <td className="py-6 px-8 transition-transform group-hover:translate-x-[-10px] duration-300">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center overflow-hidden border border-outline-variant/10 shadow-sm">
            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(supplier.name)}&background=random`} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-on-surface font-black group-hover:text-primary transition-colors text-sm">{supplier.name}</h3>
            <span className="text-[10px] font-bold text-outline uppercase tracking-widest mt-0.5">{supplier.id.slice(0, 8)}</span>
          </div>
        </div>
      </td>
      <td className="py-6 px-8 text-xs font-bold text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
          {supplier.location}
        </div>
      </td>
      <td className="py-6 px-8">
        <span className="inline-block bg-surface-container-highest text-on-surface-variant text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-outline-variant/10">
          {supplier.type || (supplier.serviceTypes ? supplier.serviceTypes[0] : "مورد")}
        </span>
      </td>
      <td className="py-6 px-8 font-bold text-primary text-xs tracking-wider" dir="ltr">{supplier.phone}</td>
      <td className="py-6 px-8">
        {supplier.verified && (
          <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest bg-primary/5 w-fit px-3 py-1.5 rounded-lg border border-primary/10">
            <CheckCircle2 className="w-4 h-4" />
            موثق
          </div>
        )}
      </td>
      <td className="py-6 px-8">
        <div className="flex gap-2 justify-end">
          <ActionBtn icon={Edit} color="text-outline hover:bg-surface-container-high" />
          <ActionBtn icon={Trash2} color="text-secondary hover:bg-secondary/10" />
        </div>
      </td>
    </>
  );
}

function ActionBtn({ icon: Icon, color }: any) {
  return (
    <button className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all active:scale-90 shadow-sm border border-transparent hover:border-current/10 ${color}`}>
      <Icon className="w-4 h-4" />
    </button>
  );
}
