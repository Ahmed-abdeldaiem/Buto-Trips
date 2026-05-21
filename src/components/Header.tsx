import { Plus, Moon, Trees, Car, Smartphone } from "lucide-react";
import { ViewType } from "../types";

interface HeaderProps {
  title: string;
  onViewChange: (view: ViewType) => void;
  onToggleTraveler?: () => void;
}

export default function Header({ title, onViewChange, onToggleTraveler }: HeaderProps) {
  return (
    <header className="fixed top-0 right-72 left-0 h-20 bg-white/70 backdrop-blur-2xl flex justify-between items-center px-8 z-40 border-b border-outline-variant/10">
      <div className="flex items-center gap-6">
        <h2 className="font-headline text-2xl font-black text-on-surface tracking-tight">{title}</h2>
        <div className="flex gap-2">
          {onToggleTraveler && (
            <button 
              onClick={onToggleTraveler}
              className="bg-secondary text-white px-5 py-2 rounded-xl text-sm font-black flex items-center gap-2 shadow-lg shadow-secondary/30 hover:scale-105 active:scale-95 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              تطبيق المسافر
            </button>
          )}

          <button 
            onClick={() => onViewChange("add-supplier")}
            className="group relative bg-primary-container/15 text-primary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-container/25 transition-all overflow-hidden"
          >
            <Plus className="w-4 h-4" />
            إضافة مورد
          </button>
          
          <button 
            onClick={() => onViewChange("add-umrah")}
            className="group relative bg-secondary-container/10 text-secondary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-secondary-container/20 transition-all overflow-hidden"
          >
            <Moon className="w-4 h-4" />
            إضافة عمرة
          </button>
          
          <button 
            onClick={() => onViewChange("add-program")}
            className="group relative bg-primary-container/15 text-primary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-container/25 transition-all overflow-hidden"
          >
            <Trees className="w-4 h-4" />
            إضافة رحلة داخلية
          </button>

          <button 
            onClick={() => onViewChange("add-limo")}
            className="group relative bg-primary-container/15 text-primary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-container/25 transition-all overflow-hidden"
          >
            <Car className="w-4 h-4" />
            إضافة ليموزين
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-primary-container overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop" 
              alt="Profile" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
