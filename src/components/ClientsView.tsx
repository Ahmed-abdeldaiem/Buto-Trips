import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Search, 
  Filter, 
  MapPin, 
  Phone, 
  Mail,
  Copy,
  Check,
  Edit,
  Trash2,
  X,
  Plus,
  Download,
  Calendar,
  MoreVertical,
  ChevronDown
} from "lucide-react";
import { Client } from "../types";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";

interface ClientsViewProps {
  data: Client[];
  onEdit: (client: Client) => void;
  onAdd: () => void;
}

export default function ClientsView({ data, onEdit, onAdd }: ClientsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [governorateFilter, setGovernorateFilter] = useState("");
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const uniqueGovernorates = Array.from(new Set(data.map(c => c.governorate).filter(Boolean))).sort();

  const filteredData = data.filter(c => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      (c.name || "").toLowerCase().includes(searchLower) || 
      (c.phone || "").toLowerCase().includes(searchLower) ||
      (c.email || "").toLowerCase().includes(searchLower);
    
    const matchesGovernorate = !governorateFilter || governorateFilter === "كل المحافظات" || (c.governorate || "") === governorateFilter;
    
    return matchesSearch && matchesGovernorate;
  });

  const handleDelete = async (id: string) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, "clients", id));
      setClientToDelete(null);
      alert("تم حذف العميل بنجاح");
    } catch (error: any) {
      handleFirestoreError(error, OperationType.DELETE, `clients/${id}`);
    }
  };

  const handleExport = () => {
    if (data.length === 0) {
      alert("لا يوجد بيانات لتصديرها");
      return;
    }
    
    const headers = ["الاسم", "رقم الهاتف", "البريد الإلكتروني", "المحافظة", "العنوان", "ملاحظات"];
    const csvRows = data.map(c => {
      const row = [
        c.name,
        c.phone,
        c.email || "",
        c.governorate || "",
        c.address || "",
        c.notes || ""
      ].map(field => `"${String(field || "").replace(/"/g, '""')}"`);
      return row.join(",");
    });

    const csvContent = "\ufeff" + [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `قائمة_العملاء_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      {/* Page Header Actions */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-on-surface tracking-tight">قاعدة بيانات العملاء</h2>
            <p className="text-xs font-bold text-outline-variant uppercase tracking-widest mt-0.5">إدارة بيانات العملاء والتواصل</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={handleExport}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-14 px-6 rounded-2xl bg-surface-container-low text-on-surface font-black text-xs uppercase tracking-widest hover:bg-surface-container-high transition-all border border-outline-variant/10 group"
          >
            <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
            تصدير الكل
          </button>
          <button 
            onClick={onAdd}
            className="flex-1 md:flex-none flex items-center justify-center gap-3 h-14 px-8 rounded-2xl bg-primary text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            إضافة عميل جديد
          </button>
        </div>
      </div>

      {/* Filters Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-[2.5rem] border border-outline-variant/10 space-y-6 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="relative flex-1">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
            <input 
              className="w-full bg-surface-container-low border-none h-14 pr-12 pl-4 rounded-2xl focus:ring-2 focus:ring-primary/20 text-on-surface font-bold placeholder:text-outline-variant transition-all"
              placeholder="ابحث عن عميل بالاسم، برقم الموبايل أو الإيميل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="w-full lg:w-64 relative group">
            <select 
              value={governorateFilter}
              onChange={(e) => setGovernorateFilter(e.target.value)}
              className="w-full h-14 bg-surface-container-low rounded-2xl px-6 pr-10 border-none focus:ring-2 focus:ring-primary/20 appearance-none font-bold text-on-surface text-sm transition-all cursor-pointer"
            >
              <option value="">كل المحافظات</option>
              {uniqueGovernorates.map(gov => (
                <option key={gov} value={gov}>{gov}</option>
              ))}
            </select>
            <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-outline w-4 h-4 group-focus-within:text-primary transition-colors" />
            <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-outline w-4 h-4 group-focus-within:text-primary transition-colors" />
          </div>
        </div>
      </motion.section>

      {/* Clients List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredData.length > 0 ? (
          filteredData.map((client, idx) => (
            <ClientCard 
              key={client.id} 
              client={client} 
              onEdit={onEdit} 
              onDelete={() => setClientToDelete(client)}
              delay={idx * 0.05} 
            />
          ))
        ) : (
          <div className="col-span-full bg-surface-container-low p-20 rounded-[2.5rem] border-2 border-dashed border-outline-variant/20 flex flex-col items-center text-center space-y-4">
            <div className="p-6 bg-white rounded-full shadow-sm">
              <Users className="w-10 h-10 text-outline-variant" />
            </div>
            <p className="text-on-surface-variant font-bold">لا يوجد نتائج لهذا البحث</p>
            <button onClick={() => { setSearchQuery(""); setGovernorateFilter(""); }} className="text-primary font-black text-xs uppercase tracking-widest hover:underline px-4 py-2">إعادة ضبط البحث</button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {clientToDelete && (
          <DeleteConfirmationModal 
            name={clientToDelete.name}
            onConfirm={() => handleDelete(clientToDelete.id)}
            onClose={() => setClientToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ClientCard({ client, onEdit, onDelete, delay }: { client: Client, onEdit: (c: Client) => void, onDelete: () => void, delay: number, key?: any }) {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const copyPhone = () => {
    navigator.clipboard.writeText(client.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="group bg-white p-6 rounded-[2rem] border border-outline-variant/10 transition-all hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 relative overflow-hidden h-full flex flex-col"
    >
      {/* Background Decorative Element */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all" />
      
      <div className="relative z-10 flex flex-col h-full">
        {/* Header with Avatar and Actions */}
        <div className="flex items-start justify-between mb-6">
          <div className="w-14 h-14 rounded-[1.25rem] bg-surface-container-low flex items-center justify-center text-primary font-black text-xl shadow-sm border border-outline-variant/5 group-hover:scale-110 transition-transform">
            {client.name.charAt(0)}
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onEdit(client)}
              className="w-10 h-10 rounded-xl bg-surface-container-low text-outline-variant hover:bg-secondary hover:text-white transition-all flex items-center justify-center border border-outline-variant/5"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button 
              onClick={onDelete}
              className="w-10 h-10 rounded-xl bg-surface-container-low text-outline-variant hover:bg-error hover:text-white transition-all flex items-center justify-center border border-outline-variant/5"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Client Info */}
        <div className="space-y-4 flex-1">
          <div>
            <h4 className="text-xl font-black text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{client.name}</h4>
            <div className="flex items-center gap-2 mt-1 text-primary font-bold text-[10px] uppercase tracking-widest">
              <MapPin className="w-3 h-3" />
              <span>{client.governorate || "غير محدد"}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl border border-outline-variant/5 group/phone relative">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-primary shadow-sm">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="font-black text-on-surface text-sm" dir="ltr">{client.phone}</span>
              </div>
              <button 
                onClick={copyPhone} 
                className="p-2 rounded-lg hover:bg-primary/10 text-outline-variant hover:text-primary transition-all active:scale-90"
              >
                {copiedPhone ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {client.email && (
              <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/5">
                <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-secondary shadow-sm">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="font-bold text-on-surface text-xs truncate max-w-[150px]">{client.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-6 pt-4 border-t border-outline-variant/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-outline-variant font-bold text-[9px] uppercase tracking-widest">
            <Calendar className="w-3 h-3" />
            <span>سجل في {client.createdAt?.toDate?.()?.toLocaleDateString('ar-EG') || "تاريخ غير متاح"}</span>
          </div>
          {client.notes && (
            <div className="relative group/note">
              <div className="p-1 px-2 bg-on-surface/5 rounded-lg text-on-surface-variant font-black text-[8px] uppercase tracking-tighter">ملاحظة</div>
              <div className="absolute bottom-full left-0 mb-2 w-48 p-3 bg-on-surface text-white rounded-xl text-[10px] font-bold opacity-0 invisible group-hover/note:opacity-100 group-hover/note:visible transition-all z-50 shadow-xl">
                {client.notes}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function DeleteConfirmationModal({ name, onConfirm, onClose }: { name: string, onConfirm: () => void, onClose: () => void }) {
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
        
        <h3 className="text-2xl font-black text-on-surface mb-2">حذف العميل</h3>
        <p className="text-on-surface-variant font-medium mb-8 leading-relaxed text-right" dir="rtl">
          هل أنت متأكد من حذف العميل <span className="text-primary font-black">"{name}"</span>؟ 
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
