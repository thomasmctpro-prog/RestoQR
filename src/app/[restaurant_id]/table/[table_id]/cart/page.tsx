'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Minus, Plus, Trash2, CreditCard, Banknote, Ticket } from 'lucide-react'
import { useClientSession } from '../../../../../lib/store'
import { Button } from '../../../../../components/ui/button'
import { Card } from '../../../../../components/ui/card'
import { ScrollArea } from '../../../../../components/ui/scroll-area'
import { Separator } from '../../../../../components/ui/separator'

export default function CartPage(props: { params: Promise<{ restaurant_id: string; table_id: string }> }) {
  const { restaurant_id, table_id } = use(props.params)
  const router = useRouter()
  const { cart, updateQuantity, removeFromCart, clearCart } = useClientSession()
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'tickets'>('card')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Hydration mismatch fix for Zustand persist
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return <div className="min-h-screen bg-[#FAFAFA]" />

  const safeCart = cart || []
  const subtotal = safeCart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  // Assuming a 10% tax rate for the mock
  const tax = subtotal * 0.10
  const total = subtotal + tax

  const handleOrder = async () => {
    if (cart.length === 0) return
    setIsSubmitting(true)

    try {
      if (paymentMethod === 'card') {
        // Stripe Flow
        const res = await fetch('/api/checkout_sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cart,
            tableId: table_id,
            restaurantId: restaurant_id,
          })
        });

        const session = await res.json();
        
        if (session.url) {
          // Redirect to Stripe Checkout
          window.location.href = session.url;
        } else {
          throw new Error('No checkout URL returned from Stripe');
        }
      } else {
        // Cash / Tickets Flow (Pay later)
        // 1. Fetch current db to get existing orders
        const res = await fetch('/api/db')
        const db = await res.json()

        // 2. Create the new order
        const newOrder = {
          id: `CMD-${Math.floor(Math.random() * 10000)}`,
          tableId: table_id,
          items: cart,
          total: total,
          status: 'new', // "new" | "preparing" | "ready" | "served"
          paymentMethod,
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        }

        // 3. Update db with new order
        const updatedOrders = [...(db.orders || []), newOrder]
        await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders: updatedOrders })
        })

        // 4. Clear cart and redirect back to menu with a success query param
        clearCart()
        router.push(`/${restaurant_id}/table/${table_id}/menu?orderSuccess=true`)
      }
    } catch (error) {
      console.error('Error submitting order:', error)
      alert("Une erreur est survenue lors de l'envoi de la commande.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-zinc-100 p-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full shrink-0 text-zinc-600"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-xl font-medium tracking-tight text-[#18181B] flex-1">Mon Panier</h1>
          {cart.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
              onClick={clearCart}
            >
              Vider
            </Button>
          )}
        </div>
      </div>

      {/* Cart Items */}
      <ScrollArea className="flex-1 p-4">
        {cart.length === 0 ? (
          <div className="h-[40vh] flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">🍽️</span>
            </div>
            <div>
              <p className="text-[#18181B] font-medium text-lg">Votre panier est vide</p>
              <p className="text-zinc-500 text-sm mt-1">Découvrez notre menu pour commencer votre commande.</p>
            </div>
            <Button 
              className="mt-4 bg-[#18181B] text-white hover:bg-black rounded-xl px-8"
              onClick={() => router.push(`/${restaurant_id}/table/${table_id}/menu`)}
            >
              Retour au menu
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <Card key={item.id} className="p-4 rounded-2xl border-zinc-100 shadow-sm flex flex-col gap-3 bg-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-[#18181B]">{item.name}</h3>
                    {(item.cooking || item.note) && (
                      <p className="text-xs text-zinc-500 mt-1">
                        {item.cooking && <span className="mr-2">Cuisson: {item.cooking}</span>}
                        {item.note && <span>Note: {item.note}</span>}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-[#18181B] whitespace-nowrap ml-4">
                    {(item.price * item.quantity).toFixed(2)} €
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 text-sm">{item.price.toFixed(2)} € / unité</span>
                  <div className="flex items-center gap-3 bg-zinc-50 p-1 rounded-xl border border-zinc-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-zinc-600 hover:bg-zinc-200"
                      onClick={() => {
                        if (item.quantity === 1) {
                          removeFromCart(item.id)
                        } else {
                          updateQuantity(item.id, -1)
                        }
                      }}
                    >
                      {item.quantity === 1 ? <Trash2 className="w-4 h-4 text-red-500" /> : <Minus className="w-4 h-4" />}
                    </Button>
                    <span className="w-4 text-center font-medium text-[#18181B]">{item.quantity}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg text-zinc-600 hover:bg-zinc-200"
                      onClick={() => updateQuantity(item.id, 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}

            <div className="mt-8 pt-4 space-y-3">
              <h2 className="font-semibold text-[#18181B]">Moyen de paiement</h2>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border ${paymentMethod === 'card' ? 'border-[#18181B] bg-zinc-50 shadow-sm' : 'border-zinc-100 bg-white'} transition-all`}
                >
                  <CreditCard className={`w-6 h-6 ${paymentMethod === 'card' ? 'text-[#18181B]' : 'text-zinc-400'}`} />
                  <span className={`text-sm font-medium ${paymentMethod === 'card' ? 'text-[#18181B]' : 'text-zinc-500'}`}>Carte</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('tickets')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border ${paymentMethod === 'tickets' ? 'border-[#18181B] bg-zinc-50 shadow-sm' : 'border-zinc-100 bg-white'} transition-all`}
                >
                  <Ticket className={`w-6 h-6 ${paymentMethod === 'tickets' ? 'text-[#18181B]' : 'text-zinc-400'}`} />
                  <span className={`text-sm font-medium ${paymentMethod === 'tickets' ? 'text-[#18181B]' : 'text-zinc-500'}`}>Titres Resto</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-2xl border ${paymentMethod === 'cash' ? 'border-[#18181B] bg-zinc-50 shadow-sm' : 'border-zinc-100 bg-white'} transition-all`}
                >
                  <Banknote className={`w-6 h-6 ${paymentMethod === 'cash' ? 'text-[#18181B]' : 'text-zinc-400'}`} />
                  <span className={`text-sm font-medium ${paymentMethod === 'cash' ? 'text-[#18181B]' : 'text-zinc-500'}`}>Espèces</span>
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="mt-8 pt-4 space-y-3">
              <h2 className="font-semibold text-[#18181B]">Résumé</h2>
              <div className="bg-white rounded-2xl p-4 border border-zinc-100 space-y-3 shadow-sm">
                <div className="flex justify-between text-sm text-zinc-600">
                  <span>Sous-total</span>
                  <span>{subtotal.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-600">
                  <span>TVA (10%)</span>
                  <span>{tax.toFixed(2)} €</span>
                </div>
                <Separator className="bg-zinc-100" />
                <div className="flex justify-between font-semibold text-lg text-[#18181B]">
                  <span>Total</span>
                  <span>{total.toFixed(2)} €</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </ScrollArea>

      {/* Checkout Bar */}
      {cart.length > 0 && (
        <div className="p-4 bg-white border-t border-zinc-100">
          <Button 
            className="w-full h-14 bg-[#18181B] hover:bg-black disabled:opacity-50 text-white rounded-2xl shadow-xl shadow-black/10 flex items-center justify-between px-6 text-lg font-medium"
            onClick={handleOrder}
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Traitement...' : 'Payer'}</span>
            <span>{total.toFixed(2)} €</span>
          </Button>
        </div>
      )}
    </div>
  )
}
