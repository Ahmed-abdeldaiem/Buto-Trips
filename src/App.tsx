import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import ListView from "./components/ListView";
import ProgramForm from "./components/ProgramForm";
import SuppliersView from "./components/SuppliersView";
import ClientsView from "./components/ClientsView";
import BookingsView from "./components/BookingsView";
import ProgramsView from "./components/ProgramsView";
import ProgramDetailView from "./components/ProgramDetailView";
import LimoForm from "./components/LimoForm";
import SupplierForm from "./components/SupplierForm";
import ClientForm from "./components/ClientForm";
import BookingForm from "./components/BookingForm";
import RequestsView from "./components/RequestsView";
import Login from "./components/Login";
import { ViewType, Program, Booking, Supplier, Client, CustomerRequest } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";
import { db, auth, handleFirestoreError, OperationType } from "./lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { getRedirectResult, onAuthStateChanged, User } from "firebase/auth";
import { PENDING_TRAVELER_GOOGLE_KEY } from "./lib/googleSignIn";

import Portal from "./components/Portal";
import TravelerApp from "./components/TravelerApp";

export default function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [currentView, setCurrentView] = useState<ViewType>("programs");
  const [isTravelerMode, setIsTravelerMode] = useState(() => {
    return localStorage.getItem("travelerMode") === "true";
  });
  const [editingItem, setEditingItem] = useState<any>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [requests, setRequests] = useState<CustomerRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const toggleTravelerMode = (val: boolean) => {
    setIsTravelerMode(val);
    localStorage.setItem("travelerMode", val.toString());
  };

  useEffect(() => {
    void getRedirectResult(auth)
      .then((result) => {
        if (!result?.user) return;
        if (sessionStorage.getItem(PENDING_TRAVELER_GOOGLE_KEY) === "1") {
          sessionStorage.removeItem(PENDING_TRAVELER_GOOGLE_KEY);
          localStorage.setItem("travelerMode", "true");
          setIsTravelerMode(true);
        }
      })
      .catch(() => {
        /* لا يوجد redirect معلّق — طبيعي */
      });

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    // Public Programs Listener (runs for everyone)
    const progQuery = collection(db, "programs");
    const unsubscribePrograms = onSnapshot(progQuery, (snapshot) => {
      const progData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Program));
      setPrograms(progData.sort((a, b) => (a.nameAr || "").localeCompare(b.nameAr || "")));
      if (!user) setLoading(false); // Only set loading false here if no user, otherwise listeners below handle it
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "programs");
    });

    return () => unsubscribePrograms();
  }, []); // Run once on mount

  useEffect(() => {
    // Admin-only Listeners should run if user is logged in
    if (!user) return;

    setLoading(true);

    // Bookings Listener
    const bookQuery = collection(db, "bookings");
    const unsubscribeBookings = onSnapshot(bookQuery, (snapshot) => {
      const bookData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(bookData.sort((a, b) => (b.date || "").localeCompare(a.date || "")));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "bookings");
    });

    // Suppliers Listener
    const suppQuery = collection(db, "suppliers");
    const unsubscribeSuppliers = onSnapshot(suppQuery, (snapshot) => {
      const suppData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier));
      setSuppliers(suppData.sort((a, b) => (a.name || a.nameAr || "").localeCompare(b.name || b.nameAr || "")));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "suppliers");
    });

    // Clients Listener
    const cliQuery = collection(db, "clients");
    const unsubscribeClients = onSnapshot(cliQuery, (snapshot) => {
      const cliData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
      setClients(cliData.sort((a, b) => (a.name || "").localeCompare(b.name || "")));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "clients");
    });

    // Requests Listener
    const reqQuery = collection(db, "special_requests");
    const unsubscribeRequests = onSnapshot(reqQuery, (snapshot) => {
      const reqData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CustomerRequest));
      setRequests(reqData.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
        return dateB - dateA;
      }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "special_requests");
    });

    return () => {
      unsubscribeBookings();
      unsubscribeSuppliers();
      unsubscribeClients();
      unsubscribeRequests();
    };
  }, [user]);

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user && !isTravelerMode) {
    return <Portal onTravelerEnter={() => {
      toggleTravelerMode(true);
      setCurrentView("traveler-home");
    }} />;
  }

  // If in traveler mode, show traveler UI
  if (isTravelerMode) {
    return <TravelerApp programs={programs} onExit={() => {
      toggleTravelerMode(false);
      setCurrentView("dashboard");
    }} />;
  }

  const getTitle = () => {
    switch (currentView) {
      case "dashboard": return "لوحة التحكم الرئيسية";
      case "programs": return "إدارة البرامج";
      case "bookings": return "إدارة الحجوزات";
      case "suppliers": return "دليل الموردين";
      case "clients": return "قاعدة بيانات العملاء";
      case "requests": return "طلبات العملاء الخاصة";
      case "add-program": return "إضافة برنامج جديد";
      case "add-umrah": return "إضافة برنامج عمرة";
      case "add-limo": return "إضافة ليموزين";
      case "add-client": return "إضافة عميل جديد";
      case "program-detail": return "تفاصيل البرنامج";
      default: return "بوتو تريبس";
    }
  };

  const handleEdit = (type: ViewType, item: any) => {
    setEditingItem(item);
    setCurrentView(type);
  };

  const handleViewChange = (view: ViewType) => {
    setEditingItem(null); // Clear editing state when switching views
    setCurrentView(view);
  };

  return (
    <div className="flex min-h-screen bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="fixed inset-0 cairo-pattern pointer-events-none z-0" />

      <Sidebar 
        currentView={currentView} 
        onViewChange={handleViewChange} 
        onToggleTraveler={() => toggleTravelerMode(true)}
      />
      
      <main className="flex-1 pr-0">
        <Header 
          title={getTitle()} 
          onViewChange={handleViewChange} 
          onToggleTraveler={() => toggleTravelerMode(true)}
        />
        
        <div className="pt-32 pb-20 px-8 mx-auto max-w-[1600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {currentView === "dashboard" && (
                <DashboardView 
                  programs={programs} 
                  bookings={bookings} 
                  suppliers={suppliers} 
                />
              )}
              {currentView === "programs" && (
                <ProgramsView 
                  data={programs} 
                  onEdit={(p) => handleEdit(p.category === 'عمرة' ? 'add-umrah' : p.category === 'ليموزين' ? 'add-limo' : 'add-program', p)} 
                  onView={(p) => {
                    setEditingItem(p);
                    setCurrentView("program-detail");
                  }}
                />
              )}
              {currentView === "program-detail" && editingItem && (
                <ProgramDetailView 
                  program={editingItem} 
                  onBack={() => setCurrentView("programs")} 
                />
              )}
              {currentView === "bookings" && (
                <BookingsView 
                  data={bookings} 
                  onEdit={(b) => handleEdit('add-booking', b)} 
                />
              )}
              {currentView === "suppliers" && (
                <SuppliersView 
                  data={suppliers} 
                  programs={programs}
                  onEdit={(s) => handleEdit('add-supplier', s)} 
                />
              )}
              {currentView === "clients" && (
                <ClientsView 
                  data={clients} 
                  onEdit={(c) => handleEdit('add-client', c)} 
                  onAdd={() => setCurrentView('add-client')}
                />
              )}
              {currentView === "requests" && (
                <RequestsView 
                  data={requests} 
                />
              )}
              {currentView === "add-program" && <ProgramForm type="domestic" initialData={editingItem} onSuccess={() => handleViewChange('programs')} />}
              {currentView === "add-umrah" && <ProgramForm type="umrah" initialData={editingItem} onSuccess={() => handleViewChange('programs')} />}
              {currentView === "add-limo" && <LimoForm initialData={editingItem} onSuccess={() => handleViewChange('programs')} />}
              {currentView === "add-supplier" && <SupplierForm initialData={editingItem} onSuccess={() => handleViewChange('suppliers')} />}
              {currentView === "add-client" && <ClientForm initialData={editingItem} onSuccess={() => handleViewChange('clients')} />}
              {currentView === "add-booking" && <BookingForm initialData={editingItem} onSuccess={() => handleViewChange('bookings')} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Background Ornaments */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-secondary/5 rounded-full blur-[100px]" />
      </div>
    </div>
  );
}
