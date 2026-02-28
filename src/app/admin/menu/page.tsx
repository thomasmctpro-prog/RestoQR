'use client'

import { useState } from 'react'
import { Search, Plus, MoreHorizontal } from 'lucide-react'
import { Card } from '../../../components/ui/card'
import { Button } from '../../../components/ui/button'
import { Switch } from '../../../components/ui/switch'

// Mock Data
const MOCK_MENU = [
  { id: 1, category: 'Entrées', name: 'Saumon Gravlax', desc: 'Aneth, baies roses, blinis maison', price: '24.00', inStock: true },
  { id: 4, category: 'Entrées', name: 'Foie Gras de Canard', desc: 'Chutney de figues, pain brioché', price: '28.00', inStock: false },
  { id: 2, category: 'Plats', name: 'Filet de Bœuf', desc: 'Pommes grenailles, jus corsé', price: '42.00', inStock: true },
  { id: 5, category: 'Plats', name: 'Risotto aux Truffes', desc: 'Parmesan affiné 24 mois', price: '36.00', inStock: true },
  { id: 3, category: 'Desserts', name: 'Millefeuille', desc: 'Vanille de Madagascar', price: '14.00', inStock: true },
]

export default function AdminMenuPage() {
  const [menuItems, setMenuItems] = useState(MOCK_MENU)
  const [activeCategory, setActiveCategory] = useState('Tous')
  
  const categories = ['Tous', ...Array.from(new Set(MOCK_MENU.map(item => item.category)))]
  
  const filteredItems = menuItems.filter(item => 
    activeCategory === 'Tous' ? true : item.category === activeCategory
  )

  const toggleStock = (id: number) => {
    setMenuItems(items => items.map(item => 
      item.id === id ? { ...item, inStock: !item.inStock } : item
    ))
    // In a real app, update Supabase here
  }

  return (
    <div className="flex flex-col h-full w-full p-8 max-w-7xl mx-auto overflow-y-auto overflow-x-hidden">
      
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Gestion du Menu</h1>
          <p className="text-zinc-400 text-sm">Contrôlez la disponibilité de vos plats en temps réel.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 flex items-center gap-3 w-64 focus-within:border-zinc-700 transition-colors">
            <Search className="w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Rechercher un plat..." 
              className="bg-transparent text-sm text-white placeholder-zinc-500 outline-none w-full"
            />
          </div>
          <Button className="bg-[#FAFAFA] hover:bg-zinc-200 text-[#18181B] rounded-xl px-6 h-10 font-medium shadow-lg shadow-white/5">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau Plat
          </Button>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex gap-2 mb-8 border-b border-zinc-800/50 pb-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 text-sm rounded-lg transition-all duration-200 ${
              activeCategory === cat
                ? 'bg-zinc-800 text-white font-medium border border-zinc-700 shadow-sm'
                : 'bg-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 border border-transparent'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Menu List */}
      <div className="space-y-4 pb-20">
        {filteredItems.map(item => (
          <Card key={item.id} className={`bg-zinc-900/50 border-zinc-800/80 p-5 rounded-2xl flex items-center justify-between transition-opacity duration-300 ${!item.inStock ? 'opacity-60' : ''}`}>
            
            <div className="flex items-center gap-6 flex-1">
              {/* Image Placeholder */}
              <div className="w-16 h-16 rounded-xl bg-zinc-800 border border-zinc-700/50 shrink-0 overflow-hidden relative group">
                {/* Fallback pattern */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,theme(colors.zinc.500)_1px,transparent_1px)] bg-[size:4px_4px]" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className={`text-lg font-medium ${item.inStock ? 'text-zinc-100' : 'text-zinc-400'}`}>{item.name}</h3>
                  <span className="text-[#D4AF37] font-medium tracking-wide">{item.price} €</span>
                </div>
                <p className="text-sm text-zinc-500 line-clamp-1">{item.desc}</p>
                <div className="text-xs text-zinc-600 font-medium uppercase tracking-wider mt-2">{item.category}</div>
              </div>
            </div>

            <div className="flex items-center gap-8 pl-8 border-l border-zinc-800/50 ml-6">
              <div className="flex flex-col items-center gap-2">
                <span className={`text-xs font-medium uppercase tracking-wider ${item.inStock ? 'text-green-500/80' : 'text-zinc-500'}`}>
                  {item.inStock ? 'En Stock' : 'Épuisé'}
                </span>
                <Switch 
                  checked={item.inStock} 
                  onCheckedChange={() => toggleStock(item.id)}
                  className="data-[state=checked]:bg-green-500/80 data-[state=unchecked]:bg-zinc-800 border-zinc-700"
                />
              </div>
              <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg">
                <MoreHorizontal className="w-5 h-5" />
              </Button>
            </div>

          </Card>
        ))}
      </div>

    </div>
  )
}
