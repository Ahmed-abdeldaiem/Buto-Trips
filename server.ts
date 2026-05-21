import express from "express";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock API for Programs
  app.get("/api/programs", (req, res) => {
    res.json([
      { id: "PRG-101", nameAr: "عمرة رجب الاقتصادية", nameEn: "Rajab Economic Umrah", supplier: "سما للسياحة", category: "عمرة", price: 15400, status: "active" },
      { id: "PRG-204", nameAr: "رحلة شرم الشيخ - منتجع النيل", nameEn: "Sharm El Sheikh Nile Resort", supplier: "فنادق جراند", category: "سياحة داخلية", price: 4500, status: "active" },
    ]);
  });

  // Mock API for Bookings
  app.get("/api/bookings", (req, res) => {
    res.json([
      { id: "BK-9021", client: "أحمد منصور", program: "رحلة الأقصر وأسوان", date: "2024-05-24", amount: 4200, status: "confirmed" },
      { id: "BK-9022", client: "سارة الكيلاني", program: "سفاري واحة سيوة", date: "2024-05-26", amount: 8500, status: "new" },
    ]);
  });

  // Mock API for Suppliers
  app.get("/api/suppliers", (req, res) => {
    res.json([
      { 
        id: "SUP-001", 
        name: "نايل هورايزون للسياحة", 
        location: "القاهرة، المعادي", 
        type: "شركة سياحة", 
        phone: "+20 100 234 5678", 
        verified: true,
        image: "https://images.unsplash.com/photo-1551882547-ff43c63fedfe?w=400&h=300&fit=crop",
        stats: { label: "برنامج متاح", value: "12" }
      },
      { 
        id: "SUP-002", 
        name: "رويال ليموزين مصر", 
        location: "الجيزة، الشيخ زايد", 
        type: "خدمات ليموزين", 
        phone: "+20 111 888 9900", 
        verified: true,
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&h=300&fit=crop",
        stats: { label: "سيارة نشطة", value: "08" }
      },
      { 
        id: "SUP-003", 
        name: "إيجيبت تور جايد", 
        location: "أسوان، وسط البلد", 
        type: "شركة سياحة", 
        phone: "+20 122 345 6789", 
        verified: true,
        image: "https://images.unsplash.com/photo-1572120360610-d971b3d50334?w=400&h=300&fit=crop",
        stats: { label: "مرشد معتمد", value: "24" }
      },
      { 
        id: "SUP-004", 
        name: "ميديكال تورز مصر", 
        location: "القاهرة، التجمع الخامس", 
        type: "خدمات طبية", 
        phone: "+20 155 000 1122", 
        verified: false,
        image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&h=300&fit=crop",
        stats: { label: "تغطية 24 ساعة", value: "متاحة" }
      },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
