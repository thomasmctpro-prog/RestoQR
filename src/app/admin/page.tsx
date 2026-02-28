'use client'

import { useState, useEffect } from 'react'
import { Plus, LayoutGrid, ListOrdered, Settings, UtensilsCrossed, CheckCircle2, Clock, Map, BellRing, Users, CreditCard, Edit, Trash2 } from 'lucide-react'
import { Card } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { Badge } from '../../components/ui/badge'
import { ScrollArea } from '../../components/ui/scroll-area'
import { motion } from 'framer-motion'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('plan')
  
  // Data State
  const [rooms, setRooms] = useState<any[]>([])
  const [activeRoom, setActiveRoom] = useState<string>('')
  const [tables, setTables] = useState<any[]>([])
  const [menuItems, setMenuItems] = useState<any[]>([])

  // Modal States
  const [selectedTable, setSelectedTable] = useState<any | null>(null)
  
  // Menu Edit State
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any | null>(null)

  // Orders State
  const [orders, setOrders] = useState<any[]>([])

  const fetchData = async () => {
    try {
      const res = await fetch('/api/db')
      const db = await res.json()
      if (db.rooms) {
        setRooms(db.rooms)
        // Only set active room if it's empty, otherwise keep current
        setActiveRoom(prev => prev ? prev : (db.rooms[0]?.id || ''))
      }
      if (db.tables) setTables(db.tables)
      if (db.menu) setMenuItems(db.menu)
      if (db.orders) setOrders(db.orders)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [])

  const updateDB = async (updates: any) => {
    try {
      await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      fetchData() // Refresh immediately
    } catch (err) {
      console.error(err)
    }
  }

  // Order Handlers
  const handleUpdateOrderStatus = (orderId: string, currentStatus: string) => {
    let newStatus = 'new'
    if (currentStatus === 'new') newStatus = 'preparing'
    else if (currentStatus === 'preparing') newStatus = 'ready'
    else newStatus = 'served' // Should probably archive/remove it at this point, but keeping simple

    const newOrders = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    setOrders(newOrders)
    updateDB({ orders: newOrders })
  }

  // Table Handlers
  const handleAddRoom = () => {
    const newName = prompt('Nom de la nouvelle salle :')
    if (newName) {
      const newRooms = [...rooms, { id: Date.now().toString(), name: newName }]
      updateDB({ rooms: newRooms })
    }
  }

  const handleAddTable = () => {
    const newName = prompt('Nom de la table :')
    if (newName && activeRoom) {
      const newTables = [...tables, {
        id: Date.now().toString(),
        roomId: activeRoom,
        name: newName,
        x: 100,
        y: 100,
        status: 'free',
        guests: 0,
        paid: false
      }]
      updateDB({ tables: newTables })
    }
  }

  const handleDragEnd = (tableId: string, info: any) => {
    const newTables = tables.map(t => {
      if (t.id === tableId) {
        return { ...t, x: t.x + info.offset.x, y: t.y + info.offset.y }
      }
      return t
    })
    // Optimistic update
    setTables(newTables)
    updateDB({ tables: newTables })
  }

  const handleTableUpdate = (updatedTable: any) => {
    const newTables = tables.map(t => t.id === updatedTable.id ? updatedTable : t)
    setSelectedTable(updatedTable) // keep modal open and updated
    setTables(newTables)
    updateDB({ tables: newTables })
  }

  // Menu Handlers
  const openMenuModal = (item?: any) => {
    if (item) {
      setEditingItem(item)
    } else {
      setEditingItem({
        id: Date.now(), // Generate new ID
        name: '',
        category: 'Plats',
        price: 0,
        desc: '',
        allergens: [],
        image: '',
        allowNote: true,
        cooking: false
      })
    }
    setIsMenuModalOpen(true)
  }

  const saveMenuItem = () => {
    if (!editingItem) return
    const exists = menuItems.find(i => i.id === editingItem.id)
    const newMenu = exists 
      ? menuItems.map(i => i.id === editingItem.id ? editingItem : i)
      : [...menuItems, editingItem]
    
    setMenuItems(newMenu)
    updateDB({ menu: newMenu })
    setIsMenuModalOpen(false)
  }

  const deleteMenuItem = (id: number) => {
    if (confirm("Supprimer ce plat ?")) {
      const newMenu = menuItems.filter(i => i.id !== id)
      setMenuItems(newMenu)
      updateDB({ menu: newMenu })
    }
  }


  const renderContent = () => {
    switch(activeTab) {
      case 'orders':
        // Filter out served orders so they don't clutter the active view
        const activeOrders = orders.filter(o => o.status !== 'served')
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-[#18181B]">Commandes en cours</h2>
            {activeOrders.length === 0 ? (
              <div className="text-center text-zinc-500 py-12 bg-white rounded-2xl border border-zinc-200">
                Aucune commande en cours
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeOrders.map(order => {
                  const table = tables.find(t => t.id === order.tableId)
                  const tableName = table ? table.name : `Table Inconnue`
                  
                  return (
                    <Card key={order.id} className="p-5 rounded-2xl border-zinc-200 shadow-sm flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">{tableName}</h3>
                          <p className="text-zinc-500 text-xs">COMMANDE #{order.id.slice(0, 8).toUpperCase()}</p>
                        </div>
                        <Badge variant="outline" className={`
                          ${order.status === 'new' ? 'bg-blue-50 text-blue-600 border-blue-200' : ''}
                          ${order.status === 'preparing' ? 'bg-amber-50 text-amber-600 border-amber-200' : ''}
                          ${order.status === 'ready' ? 'bg-green-50 text-green-600 border-green-200' : ''}
                        `}>
                          {order.status === 'new' && 'Nouvelle'}
                          {order.status === 'preparing' && 'En préparation'}
                          {order.status === 'ready' && 'Prête'}
                        </Badge>
                      </div>
                      
                      {/* Order items list */}
                      <div className="flex-1 space-y-2 mb-4 bg-zinc-50 p-3 rounded-xl overflow-y-auto max-h-[150px]">
                        {order.items.map((item: any) => (
                          <div key={item.cartItemId} className="text-sm">
                            <div className="flex justify-between">
                              <span className="font-medium text-[#18181B]">{item.quantity}x {item.name}</span>
                              <span className="text-zinc-500">{(item.price * item.quantity).toFixed(2)}€</span>
                            </div>
                            {item.note && (
                              <p className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded mt-1">Note: {item.note}</p>
                            )}
                            {item.cookingPreference && (
                              <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded mt-1">Cuisson: {item.cookingPreference}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-3 mt-auto pt-4 border-t border-zinc-100">
                        <div className="flex justify-between items-center text-sm text-zinc-600">
                          <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {new Date(order.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          <div className="flex items-center gap-2">
                            {order.paymentMethod === 'card' && <CreditCard className="w-4 h-4 text-zinc-400" />}
                            {order.paymentMethod === 'cash' && <span className="text-zinc-400 font-bold">€</span>}
                            {order.paymentMethod === 'ticket' && <span className="text-zinc-400 font-bold">TR</span>}
                            <span className="font-bold text-[#18181B] text-lg">{order.total.toFixed(2)}€</span>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          {order.status !== 'ready' && (
                            <Button 
                              className="w-full bg-[#18181B]"
                              onClick={() => handleUpdateOrderStatus(order.id, order.status)}
                            >
                              {order.status === 'new' ? 'Préparer' : 'Prêt à servir'}
                            </Button>
                          )}
                          {order.status === 'ready' && (
                            <Button 
                              className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                              onClick={() => handleUpdateOrderStatus(order.id, order.status)}
                            >
                              <CheckCircle2 className="w-4 h-4" /> Servie
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        )

      case 'plan':
        return (
          <div className="h-full flex flex-col space-y-4 relative">
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
              <div className="flex space-x-2">
                {rooms.map(room => (
                  <button
                    key={room.id}
                    onClick={() => setActiveRoom(room.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
                      activeRoom === room.id 
                        ? 'bg-[#18181B] text-white' 
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                    }`}
                  >
                    {room.name}
                  </button>
                ))}
                <Button variant="outline" size="icon" className="rounded-xl border-dashed" onClick={handleAddRoom}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <Button onClick={handleAddTable} className="bg-[#D4AF37] hover:bg-[#C5A028] text-white rounded-xl">
                <Plus className="w-4 h-4 mr-2" /> Ajouter Table
              </Button>
            </div>

            {/* Floor Plan Canvas */}
            <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-3xl relative overflow-hidden min-h-[600px] shadow-inner pattern-dots pattern-zinc-200 pattern-bg-transparent pattern-size-4 pattern-opacity-100">
              {tables.filter(t => t.roomId === activeRoom).map(table => (
                <motion.div
                  key={table.id}
                  drag
                  dragMomentum={false}
                  onDragEnd={(e, info) => handleDragEnd(table.id, info)}
                  onClick={() => setSelectedTable(table)}
                  initial={{ x: table.x, y: table.y }}
                  animate={{ x: table.x, y: table.y }}
                  className={`absolute w-24 h-24 rounded-full flex flex-col items-center justify-center cursor-move shadow-lg transition-colors border-4 ${
                    table.status === 'free' ? 'bg-white border-zinc-200 text-zinc-600' :
                    table.status === 'occupied' ? 'bg-[#18181B] border-[#18181B] text-white' :
                    'bg-red-50 border-red-500 text-red-600 animate-pulse'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="font-bold text-lg">{table.name}</span>
                  <div className="flex items-center gap-1 text-sm mt-1 opacity-80">
                    <Users className="w-3 h-3" /> {table.guests || 0}
                  </div>
                  
                  {table.status === 'needs_attention' && (
                    <BellRing className="w-5 h-5 absolute -top-2 -right-2 text-red-500 bg-white rounded-full p-0.5" />
                  )}
                  {table.paid && (
                    <div className="absolute -bottom-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> PAYÉ
                    </div>
                  )}
                </motion.div>
              ))}
              
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur p-3 rounded-xl border border-zinc-200 text-xs text-zinc-500 flex flex-col gap-2 shadow-sm">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-zinc-200 bg-white"></div> Libre</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#18181B]"></div> Occupée</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-50 border-2 border-red-500"></div> Demande Serveur</div>
              </div>
            </div>

            {/* Table Details Modal */}
            {selectedTable && (
              <div className="absolute top-4 right-4 w-80 bg-white p-6 rounded-3xl shadow-2xl border border-zinc-200 animate-in slide-in-from-right-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">{selectedTable.name}</h3>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedTable(null)}>✕</Button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-zinc-500">Statut</label>
                    <select 
                      className="w-full mt-1 p-2 bg-zinc-50 border border-zinc-200 rounded-lg outline-none"
                      value={selectedTable.status}
                      onChange={(e) => handleTableUpdate({...selectedTable, status: e.target.value})}
                    >
                      <option value="free">Libre</option>
                      <option value="occupied">Occupée</option>
                      <option value="needs_attention">Demande Serveur</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-zinc-500">Couverts</label>
                    <div className="flex items-center gap-4 mt-1">
                      <Button variant="outline" size="sm" onClick={() => handleTableUpdate({...selectedTable, guests: Math.max(0, selectedTable.guests - 1)})}>-</Button>
                      <span className="font-semibold text-lg">{selectedTable.guests || 0}</span>
                      <Button variant="outline" size="sm" onClick={() => handleTableUpdate({...selectedTable, guests: (selectedTable.guests || 0) + 1})}>+</Button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                    <span className="font-medium text-[#18181B]">Commande Payée</span>
                    <button 
                      className={`w-12 h-6 rounded-full transition-colors relative ${selectedTable.paid ? 'bg-green-500' : 'bg-zinc-200'}`}
                      onClick={() => handleTableUpdate({...selectedTable, paid: !selectedTable.paid})}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${selectedTable.paid ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )

      case 'menu':
        // Group items by category
        const categories = Array.from(new Set(menuItems.map(i => i.category)))
        
        return (
          <div className="space-y-6 flex flex-col h-full">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-[#18181B]">Gestion du Menu</h2>
              <Button onClick={() => openMenuModal()} className="bg-[#18181B] text-white rounded-xl">
                <Plus className="w-4 h-4 mr-2" /> Ajouter un Plat / Boisson
              </Button>
            </div>

            <ScrollArea className="flex-1 pr-4">
              {categories.map(cat => (
                <div key={cat as string} className="mb-8">
                  <h3 className="text-lg font-bold border-b border-zinc-200 pb-2 mb-4 text-zinc-800">{cat as string}</h3>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {menuItems.filter(i => i.category === cat).map(item => (
                      <Card key={item.id} className="p-4 rounded-xl flex items-center gap-4 shadow-sm border-zinc-200">
                        {item.image ? (
                          <div className="w-16 h-16 rounded-lg bg-zinc-100 shrink-0 overflow-hidden relative">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-zinc-100 shrink-0 flex items-center justify-center">
                            <UtensilsCrossed className="text-zinc-300" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-[#18181B] truncate">{item.name}</h4>
                          <p className="text-sm text-[#D4AF37] font-medium">{item.price} €</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-[#18181B]" onClick={() => openMenuModal(item)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-red-500" onClick={() => deleteMenuItem(item.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </ScrollArea>

            {/* Menu Edit Modal */}
            {isMenuModalOpen && editingItem && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="flex justify-between items-center mb-6 shrink-0">
                    <h2 className="text-xl font-bold text-[#18181B]">
                      {editingItem.name ? 'Modifier' : 'Nouveau Plat / Boisson'}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={() => setIsMenuModalOpen(false)}>✕</Button>
                  </div>
                  
                  <ScrollArea className="flex-1 -mx-2 px-2">
                    <div className="space-y-4 pb-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-sm font-medium">Nom</label>
                          <input type="text" className="w-full p-2 border border-zinc-200 rounded-lg outline-none" 
                            value={editingItem.name} onChange={e => setEditingItem({...editingItem, name: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-sm font-medium">Prix (€)</label>
                          <input type="number" className="w-full p-2 border border-zinc-200 rounded-lg outline-none" 
                            value={editingItem.price} onChange={e => setEditingItem({...editingItem, price: parseFloat(e.target.value)})} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-sm font-medium">Catégorie</label>
                        <select className="w-full p-2 border border-zinc-200 rounded-lg outline-none bg-white"
                          value={editingItem.category} onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                        >
                          <option>Entrées</option>
                          <option>Plats</option>
                          <option>Desserts</option>
                          <option>Boissons</option>
                          <option>Menus</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-sm font-medium">Description</label>
                        <textarea className="w-full p-2 border border-zinc-200 rounded-lg outline-none resize-none" rows={3}
                          value={editingItem.desc} onChange={e => setEditingItem({...editingItem, desc: e.target.value})} />
                      </div>

                      <div className="space-y-1">
                        <label className="text-sm font-medium">Image URL (Optionnel)</label>
                        <input type="text" className="w-full p-2 border border-zinc-200 rounded-lg outline-none" placeholder="/images/menu/..."
                          value={editingItem.image || ''} onChange={e => setEditingItem({...editingItem, image: e.target.value})} />
                      </div>

                      <div className="flex items-center gap-6 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={editingItem.cooking || false} 
                            onChange={e => setEditingItem({...editingItem, cooking: e.target.checked})} className="rounded text-[#18181B]" />
                          <span className="text-sm">Demander cuisson</span>
                        </label>
                      </div>
                    </div>
                  </ScrollArea>

                  <div className="pt-4 mt-auto shrink-0 flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setIsMenuModalOpen(false)}>Annuler</Button>
                    <Button className="flex-1 bg-[#18181B] text-white" onClick={saveMenuItem}>Enregistrer</Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )

      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-zinc-400">
            <LayoutGrid className="w-16 h-16 mb-4 opacity-20" />
            <p>Module en cours de développement</p>
          </div>
        )
    }
  }

  return (
    <div className="h-screen flex bg-zinc-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#18181B] text-zinc-400 flex flex-col shadow-2xl z-20 shrink-0">
        <div className="p-6">
          <h1 className="text-white text-xl font-semibold flex items-center gap-2">
            <UtensilsCrossed className="text-[#D4AF37]" />
            La Table Dorée
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'orders' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <ListOrdered className="w-5 h-5" />
            Commandes
            <Badge className="ml-auto bg-[#D4AF37] text-white border-none py-0 h-5">3</Badge>
          </button>
          
          <button 
            onClick={() => setActiveTab('plan')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'plan' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Map className="w-5 h-5" />
            Plan de Salle
          </button>
          
          <button 
            onClick={() => setActiveTab('menu')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'menu' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            Gestion Menu
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'settings' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            Paramètres
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8 relative isolate">
        {renderContent()}
      </main>
    </div>
  )
}

