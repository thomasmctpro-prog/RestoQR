'use client'

import { Suspense, use, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useClientSession } from '../../../../../lib/store'
import { CheckCircle2, ChevronRight, Loader2, Receipt } from 'lucide-react'
import { Button } from '../../../../../components/ui/button'

function SuccessContent({ restaurant_id, table_id }: { restaurant_id: string; table_id: string }) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get('session_id')
  
  const { cart, clearCart } = useClientSession()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [orderDetails, setOrderDetails] = useState<any>(null)

  useEffect(() => {
    if (!sessionId) {
      setStatus('error')
      return
    }

    const processOrder = async () => {
      try {
        // In a real app, we'd verify the session_id with a backend route
        // For this prototype, we consider the presence of session_id as success
        // since we are trusting Stripe's redirect.
        
        // 1. Fetch current db to get existing orders
        const res = await fetch('/api/db')
        const db = await res.json()

        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
        const total = subtotal + (subtotal * 0.10)

        const orderInfo = {
          id: `CMD-${Math.floor(Math.random() * 10000)}`,
          tableId: table_id,
          items: [...cart], // clone cart before clearing
          total: total,
          status: 'new', // It goes to "new" so the kitchen prepares it
          paymentMethod: 'card', 
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        }
        
        setOrderDetails(orderInfo);

        // 3. Update db with new order ONLY IF we have items in cart 
        // to prevent duplicate firing on page refresh
        if (cart.length > 0) {
          const updatedOrders = [...(db.orders || []), orderInfo]
          await fetch('/api/db', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orders: updatedOrders })
          })

          // 4. Clear cart after successful order submission
          clearCart()
        }

        setStatus('success')
      } catch (error) {
        console.error('Error confirming order:', error)
        setStatus('error')
      }
    }

    processOrder()
    
    // Disable exhaustive deps because we want this to run once when component mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId])

  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return <div className="min-h-screen bg-[#FAFAFA]" />

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 animate-spin text-[#18181B] mb-4" />
        <h1 className="text-xl font-medium text-[#18181B]">Validation de votre paiement...</h1>
        <p className="text-zinc-500 mt-2 text-center">Veuillez patienter pendant que nous confirmons votre commande avec la cuisine.</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <span className="text-3xl">❌</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#18181B] mb-2">Erreur de paiement</h1>
        <p className="text-zinc-600 mb-8 max-w-sm">
          Nous n'avons pas pu valider votre paiement. Veuillez réessayer ou utiliser un autre moyen de paiement.
        </p>
        <Button 
          className="bg-[#18181B] text-white hover:bg-black rounded-xl px-8"
          onClick={() => router.push(`/${restaurant_id}/table/${table_id}/cart`)}
        >
          Retour au panier
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-8 shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        
        <h1 className="text-3xl font-semibold text-[#18181B] mb-3 tracking-tight">
          Paiement accepté !
        </h1>
        
        <p className="text-zinc-600 text-lg mb-8 max-w-md">
          Votre commande a été envoyée en cuisine. Elle sera préparée dans les plus brefs délais.
        </p>

        {orderDetails && (
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-sm border border-zinc-100 mb-8 text-left">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-dashed border-zinc-200">
              <div className="w-10 h-10 bg-zinc-100 rounded-xl flex items-center justify-center">
                <Receipt className="w-5 h-5 text-zinc-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Commande</p>
                <p className="font-semibold text-[#18181B]">{orderDetails.id}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Total</p>
                <p className="font-semibold text-[#18181B]">{orderDetails.total.toFixed(2)} €</p>
              </div>
            </div>

            <div className="space-y-4">
              {orderDetails.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <span className="font-medium text-zinc-400">{item.quantity}x</span>
                    <span className="font-medium text-[#18181B]">{item.name}</span>
                  </div>
                  <span className="text-zinc-500 whitespace-nowrap ml-4">
                    {(item.price * item.quantity).toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button 
          className="w-full max-w-md h-14 bg-[#18181B] text-white hover:bg-black rounded-2xl text-lg font-medium shadow-xl shadow-black/10 group"
          onClick={() => router.push(`/${restaurant_id}/table/${table_id}/menu?orderSuccess=true`)}
        >
          Retourner au menu
          <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  )
}

export default function SuccessPage(props: { params: Promise<{ restaurant_id: string; table_id: string }> }) {
  const params = use(props.params)
  
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
        <Loader2 className="w-12 h-12 animate-spin text-[#18181B] mb-4" />
      </div>
    }>
      <SuccessContent restaurant_id={params.restaurant_id} table_id={params.table_id} />
    </Suspense>
  )
}
