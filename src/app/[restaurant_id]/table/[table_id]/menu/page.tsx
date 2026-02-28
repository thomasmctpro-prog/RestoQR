'use client'

import { useState, use, useEffect, Suspense } from 'react'
import { Plus, BellRing, Search, X, Users, CheckCircle } from 'lucide-react'
import { Card } from '../../../../../components/ui/card'
import { Button } from '../../../../../components/ui/button'
import { Badge } from '../../../../../components/ui/badge'
import { ScrollArea, ScrollBar } from '../../../../../components/ui/scroll-area'
import { useClientSession } from '../../../../../lib/store'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'

function MenuContent({ params }: { params: { restaurant_id: string; table_id: string } }) {
  const { restaurant_id, table_id } = params
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderSuccess = searchParams.get('orderSuccess') === 'true'
  
  const { cart, addToCart } = useClientSession()
  const [activeCategory, setActiveCategory] = useState('Entrées')
  
  // Dynamic Data State
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [tableInfo, setTableInfo] = useState<any>(null)
  const [roomInfo, setRoomInfo] = useState<any>(null)
  const [showSuccessBanner, setShowSuccessBanner] = useState(orderSuccess)

  // Modal State
  const [selectedItem, setSelectedItem] = useState<any | null>(null)
  const [note, setNote] = useState('')
  const [cooking, setCooking] = useState('À point')
  
  // Covers Modal State
  const [showCoversModal, setShowCoversModal] = useState(false)
  const [guestCount, setGuestCount] = useState(2)

  // Hydration fix for Zustand persist
  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => {
    setIsMounted(true)
  }, [])



  // Fetch initial data
  const fetchData = async () => {
    try {
      const res = await fetch('/api/db')
      const db = await res.json()
      
      setMenuItems(db.menu || [])
      
      // Extract unique categories from menu
      const uniqueCats = Array.from(new Set(db.menu.map((item: any) => item.category))) as string[]
      setCategories(uniqueCats.length ? uniqueCats : ['Entrées'])
      if (!uniqueCats.includes(activeCategory) && uniqueCats.length > 0) {
        setActiveCategory(uniqueCats[0])
      }

      // Find Table Info
      const table = db.tables?.find((t: any) => t.id === table_id)
      if (table) {
        setTableInfo(table)
        setGuestCount(table.guests || 2)
        const room = db.rooms?.find((r: any) => r.id === table.roomId)
        if (room) setRoomInfo(room)
      }
    } catch (err) {
      console.error("Failed to fetch data:", err)
    }
  }

  // Polling every 5 seconds
  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [table_id])

  // Hide success banner after 5 seconds
  useEffect(() => {
    if (showSuccessBanner) {
      const timer = setTimeout(() => {
        setShowSuccessBanner(false)
        // Optionally remove the query param here
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [showSuccessBanner])

  // Update Covers
  const updateGuests = async () => {
    try {
      if (tableInfo) {
        // Optimistic update
        setTableInfo({...tableInfo, guests: guestCount})
        setShowCoversModal(false)

        const res = await fetch('/api/db')
        const db = await res.json()
        const newTables = db.tables.map((t: any) => t.id === table_id ? { ...t, guests: guestCount } : t)
        
        await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tables: newTables })
        })
      }
    } catch (err) {
      console.error("Failed to update guests:", err)
    }
  }

  const handleCallServer = async () => {
    alert("Le serveur a été appelé et arrivera d'ici peu.")
    // Optional: Could update table status to 'needs_attention' here
  }

  const handleAddToCartClick = (item: any) => {
    setSelectedItem(item)
    setNote('')
    setCooking('À point')
  }

  const confirmAddToCart = () => {
    if (selectedItem) {
      addToCart({
        baseId: selectedItem.id,
        name: selectedItem.name,
        price: selectedItem.price,
        cooking: selectedItem.cooking ? cooking : undefined,
        note: note || undefined
      })
      setSelectedItem(null)
    }
  }

  const filteredItems = menuItems.filter((item) => item.category === activeCategory)

  if (!isMounted) return <div className="min-h-screen bg-[#FAFAFA]" />

  const safeCart = cart || []
  const cartCount = safeCart.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans mb-24 relative">
      {/* Success Banner */}
      {showSuccessBanner && (
        <div className="bg-green-500 text-white px-4 py-3 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium text-sm">Votre commande a été envoyée !</span>
          <button onClick={() => setShowSuccessBanner(false)} className="ml-auto">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sticky Top Navigation */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-zinc-100 flex flex-col">
        {/* Restaurant Header */}
        <div className="bg-[#18181B] text-white px-4 py-3 flex justify-between items-center">
          <div>
            <h2 className="font-semibold text-sm opacity-90">{roomInfo?.name || 'Salle'}</h2>
            <h1 className="text-xl font-bold">{tableInfo?.name || `Table ${table_id}`}</h1>
          </div>
          <Button 
            variant="ghost" 
            className="text-white hover:bg-white/20 rounded-full flex items-center gap-2 h-10 px-3"
            onClick={() => setShowCoversModal(true)}
          >
            <Users className="w-4 h-4" />
            <span className="font-medium">{tableInfo?.guests || guestCount}</span>
          </Button>
        </div>

        {/* Menu Header */}
        <div className="px-4 py-2 border-b border-zinc-100">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium tracking-tight text-[#18181B]">La Carte</h2>
            <Button variant="ghost" size="icon" className="text-zinc-500 rounded-full h-8 w-8">
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Categories */}
        <ScrollArea className="w-full whitespace-nowrap bg-white/80">
          <div className="flex w-max space-x-2 p-2 px-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 text-sm rounded-full transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-[#18181B] text-white shadow-md'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="invisible" />
        </ScrollArea>
      </div>

      {/* Menu List */}
      <div className="flex-1 p-4 space-y-4">
        <h2 className="text-lg font-semibold text-[#18181B] pt-2">{activeCategory}</h2>
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="p-4 rounded-2xl border-zinc-100 shadow-sm flex gap-4 bg-white/60 overflow-hidden">
              {item.image && (
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
              )}
              <div className="flex-1 space-y-2 flex flex-col justify-center">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-base text-[#18181B] leading-tight">{item.name}</h3>
                  <span className="font-medium text-[#18181B]">{item.price} €</span>
                </div>
                <p className="text-sm text-[#71717A] leading-base">{item.desc}</p>
                
                {/* Allergens */}
                {item.allergens.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {item.allergens.map((alg) => (
                      <Badge key={alg} variant="secondary" className="bg-zinc-100 text-zinc-500 text-[10px] font-normal px-2 py-0.5">
                        {alg}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-end">
                <Button 
                  size="icon" 
                  className="rounded-full bg-zinc-100 text-[#18181B] hover:bg-[#D4AF37] hover:text-white transition-colors border-none shadow-none h-10 w-10 shrink-0"
                  onClick={() => handleAddToCartClick(item)}
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            </Card>
          ))}
          {filteredItems.length === 0 && (
            <p className="text-sm text-zinc-400 italic">Aucun plat dans cette catégorie.</p>
          )}
        </div>
      </div>

      {/* Persistent Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA] to-transparent z-40">
        <div className="flex gap-3 max-w-sm mx-auto">
          <Button 
            className="flex-1 h-14 bg-[#18181B] hover:bg-black text-white rounded-2xl shadow-xl shadow-black/10 flex items-center justify-between px-6 transition-transform active:scale-95"
            onClick={() => router.push(`/${restaurant_id}/table/${table_id}/cart`)}
          >
            <span className="font-medium">Voir le panier</span>
            {cartCount > 0 && (
              <Badge className="bg-white/20 hover:bg-white/20 text-white border-none shrink-0 ml-2">
                {cartCount}
              </Badge>
            )}
          </Button>
          <Button 
            variant="outline"
            size="icon"
            className="h-14 w-14 rounded-2xl border-zinc-200 bg-white shadow-sm text-zinc-600 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors shrink-0"
            onClick={handleCallServer}
          >
            <BellRing className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Options Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-[#18181B]">Options - {selectedItem.name}</h2>
              <Button variant="ghost" size="icon" className="rounded-full text-zinc-500 hover:bg-zinc-100" onClick={() => setSelectedItem(null)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-6">
              {selectedItem.cooking && (
                <div className="space-y-3">
                  <label className="text-sm font-medium text-[#18181B]">Cuisson</label>
                  <div className="flex flex-wrap gap-2">
                    {['Bleu', 'Saignant', 'À point', 'Bien cuit'].map((c) => (
                      <button
                        key={c}
                        onClick={() => setCooking(c)}
                        className={`px-4 py-2 text-sm rounded-xl border transition-all ${
                          cooking === c 
                            ? 'border-[#18181B] bg-[#18181B] text-white shadow-md' 
                            : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {true && (
                <div className="space-y-3">
                  <label htmlFor="note" className="text-sm font-medium text-[#18181B]">Instructions spéciales</label>
                  <textarea
                    id="note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ex: Sans sauce, pas de sel..."
                    className="w-full rounded-xl border border-zinc-200 p-3 text-sm min-h-[100px] outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all resize-none"
                  />
                </div>
              )}

              <Button 
                className="w-full h-14 bg-[#18181B] hover:bg-black text-white rounded-2xl shadow-xl shadow-black/10 text-base font-medium mt-4"
                onClick={confirmAddToCart}
              >
                Ajouter au panier • {selectedItem.price} €
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Covers Modal */}
      {showCoversModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-semibold text-[#18181B] text-center mb-6">Nombre de couverts</h2>
            
            <div className="flex items-center justify-center gap-6 mb-8">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-14 w-14 rounded-full border-zinc-200"
                onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
              >
                <div className="text-2xl font-light">-</div>
              </Button>
              <span className="text-4xl font-semibold text-[#18181B] w-12 text-center">{guestCount}</span>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-14 w-14 rounded-full border-zinc-200"
                onClick={() => setGuestCount(guestCount + 1)}
              >
                <Plus className="w-6 h-6" />
              </Button>
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1 h-12 rounded-xl"
                onClick={() => {
                  setGuestCount(tableInfo?.guests || 2)
                  setShowCoversModal(false)
                }}
              >
                Annuler
              </Button>
              <Button 
                className="flex-1 h-12 bg-[#18181B] text-white rounded-xl"
                onClick={updateGuests}
              >
                Valider
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MenuPage(props: { params: Promise<{ restaurant_id: string; table_id: string }> }) {
  const params = use(props.params)
  
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">Chargement du menu...</div>}>
      <MenuContent params={params} />
    </Suspense>
  )
}
