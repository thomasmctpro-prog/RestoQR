import { Metadata } from 'next'
import { LayoutDashboard, Utensils, Settings, LogOut } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "L'Étoile | Admin",
  description: 'Restaurant Order Management Dashboard',
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-[#09090B] text-[#FAFAFA] font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 border-r border-zinc-800 bg-[#09090B] flex flex-col items-center lg:items-start lg:px-6 py-6 z-20 shrink-0">
        <div className="mb-10 w-full flex justify-center lg:justify-start">
          <h1 className="text-2xl font-serif text-[#D4AF37] tracking-widest hidden lg:block">L'Étoile</h1>
          <span className="text-xl font-serif text-[#D4AF37] lg:hidden">L'</span>
        </div>

        <nav className="flex-1 w-full flex flex-col gap-4">
          <Link href="/admin" className="flex items-center gap-4 px-3 py-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors group">
            <LayoutDashboard className="w-6 h-6 shrink-0 group-hover:text-[#D4AF37] transition-colors" />
            <span className="font-medium hidden lg:block">Dashboard</span>
          </Link>
          <Link href="/admin/menu" className="flex items-center gap-4 px-3 py-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors group">
            <Utensils className="w-6 h-6 shrink-0 group-hover:text-[#D4AF37] transition-colors" />
            <span className="font-medium hidden lg:block">Menu</span>
          </Link>
          <button className="flex items-center gap-4 px-3 py-3 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors group">
            <Settings className="w-6 h-6 shrink-0 group-hover:text-[#D4AF37] transition-colors" />
            <span className="font-medium hidden lg:block">Paramètres</span>
          </button>
        </nav>

        <div className="w-full pt-6 border-t border-zinc-800 mt-auto flex flex-col items-center lg:items-start gap-4">
          <div className="flex items-center gap-3 w-full justify-center lg:justify-start px-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0 text-sm font-medium">T</div>
            <div className="hidden lg:block overflow-hidden">
              <p className="text-sm font-medium truncate">Thomas</p>
              <p className="text-xs text-zinc-500 truncate">Manager</p>
            </div>
          </div>
          <button className="flex items-center gap-4 px-3 py-3 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl w-full transition-colors justify-center lg:justify-start">
            <LogOut className="w-6 h-6 shrink-0" />
            <span className="font-medium hidden lg:block">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950 relative">
        {/* Subtle Glow Overlay */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D4AF37]/5 blur-[120px] pointer-events-none rounded-full" />
        {children}
      </main>
    </div>
  )
}
