import { Link, Outlet, useNavigate, useLocation } from "react-router-dom"
import { Users, Briefcase, CheckSquare, LayoutDashboard, LogOut, FileText, CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import GlobalSearch from "@/components/GlobalSearch"
export default function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation() // Şu an hangi sayfadayız?

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }

  // Menü Elemanları
  const menuItems = [
    { icon: LayoutDashboard, label: "Genel Bakış", path: "/dashboard" },
    { icon: CalendarIcon, label: "Takvim", path: "/dashboard/calendar" },
    { icon: Users, label: "Müvekkiller", path: "/dashboard/clients" },
    { icon: Briefcase, label: "Davalar", path: "/dashboard/cases" },
    { icon: CheckSquare, label: "Görevler", path: "/dashboard/tasks" },
    { icon: FileText, label: "Dökümanlar", path: "/dashboard/documents" }, // İleride yaparız
  ]

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-900">
      {/* SOL SIDEBAR (Masaüstünde görünür, mobilde gizlenir şimdilik) */}
      <aside className="hidden w-64 border-r bg-white dark:bg-zinc-950 lg:flex flex-col">
        <div className="flex h-14 items-center border-b px-6 font-bold text-xl">
          Avukat ERP
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors 
                  ${isActive 
                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50" 
                    : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:text-zinc-50"
                  }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t">
          <Button variant="outline" className="w-full gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </Button>
        </div>
      </aside>

      {/* SAĞ TARAF (ANA İÇERİK) */}
      <main className="flex-1 flex flex-col">
        {/* Mobil Header (Sadece mobilde görünür) */}
        <header className="flex h-14 items-center gap-4 border-b bg-white px-6 lg:hidden dark:bg-zinc-950">
          <div className="font-bold">Avukat ERP</div>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <header className="hidden lg:flex h-16 items-center border-b bg-white px-8 dark:bg-zinc-950 justify-between">
            <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                {/* Sayfa başlığı dinamik olabilir ama şimdilik sabit */}
                Hoş Geldiniz
            </h2>
            <div className="flex items-center gap-4">
                <GlobalSearch /> {/* <--- ARAMA KUTUSU BURADA */}
                {/* İstersen buraya Profil butonu vs. de ekleyebilirsin */}
            </div>
        </header>

        {/* Sayfa İçeriği Buraya Gelecek */}
        <div className="flex-1 p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}