import { Home, Compass, Calendar, Users, Building2, Contact, LogOut, Plane, Bell } from "lucide-react";
import { ViewType } from "../types";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  onToggleTraveler?: () => void;
}

export default function Sidebar({ currentView, onViewChange, onToggleTraveler }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "الشاشة الرئيسية", icon: Home },
    { id: "programs", label: "البرامج", icon: Compass },
    { id: "bookings", label: "الحجوزات", icon: Calendar },
    { id: "requests", label: "طلبات خاصة", icon: Bell },
    { id: "suppliers", label: "الموردين", icon: Building2 },
    { id: "clients", label: "العملاء", icon: Contact },
  ] as const;

  return (
    <aside className="w-72 h-screen bg-white shadow-xl flex flex-col pt-8 border-l border-outline-variant/15 sticky top-0">
      <div className="px-8 mb-10">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-primary/20">
            <img src="https://lh3.googleusercontent.com/d/1a1msJfh0DeXnf-ypEbmULIi4W_kcJo0I" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <span className="text-xl font-black text-primary">بوتو تريبس</span>
        </div>
        <p className="text-[10px] text-on-surface/50 font-bold tracking-widest uppercase">إدارة الرحلات الملكية</p>
      </div>

      <nav className="flex-1 space-y-2 px-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-4 py-3 px-4 rounded-xl transition-all ${
              currentView === item.id
                ? "bg-primary/10 text-primary font-bold shadow-sm"
                : "text-on-surface/70 hover:bg-primary/5"
            }`}
          >
            <item.icon className={`w-5 h-5 ${currentView === item.id ? "fill-primary/20" : ""}`} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}

        {onToggleTraveler && (
          <div className="pt-4 mt-4 border-t border-outline-variant/10">
            <button
              onClick={onToggleTraveler}
              className="w-full flex items-center gap-4 py-4 px-4 rounded-xl bg-secondary/10 text-secondary font-black shadow-sm hover:scale-[1.02] active:scale-95 transition-all"
            >
              <Plane className="w-6 h-6 rotate-45" />
              <span className="text-lg">عرض تطبيق المسافر</span>
            </button>
          </div>
        )}
      </nav>

      <div className="p-6 mt-auto border-t border-outline-variant/15 space-y-4">
        <div className="flex items-center gap-3 p-2 bg-surface-container-low rounded-2xl">
          <img
            className="w-10 h-10 rounded-full object-cover border-2 border-white"
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
            alt="Admin"
          />
          <div className="flex-1">
            <p className="text-sm font-bold text-on-surface">مدير النظام</p>
            <p className="text-[10px] text-on-surface/50 font-bold">لوحة التحكم</p>
          </div>
          <button className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
