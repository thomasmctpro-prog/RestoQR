'use client'

import { useState, use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useClientSession } from '../../../../lib/store'
import { Card } from '../../../../components/ui/card'
import { Button } from '../../../../components/ui/button'
import { Minus, Plus } from 'lucide-react'

export default function WelcomePage(props: {
  params: Promise<{ restaurant_id: string; table_id: string }>
}) {
  const params = use(props.params)
  const router = useRouter()
  const setSession = useClientSession((state) => state.setSession)
  const [guests, setGuests] = useState(1)
  const [lang, setLang] = useState<'FR' | 'EN'>('FR')

  const handleStart = () => {
    // Ideally, create a session/order in Supabase here
    setSession(params.restaurant_id, params.table_id)
    router.push(`/${params.restaurant_id}/table/${params.table_id}/menu`)
  }

  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return <div className="min-h-screen bg-[#FAFAFA]" />

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle Background Texture/Blur would go here */}
      <div className="absolute inset-0 bg-gradient-to-br from-zinc-100 to-zinc-50 opacity-50 z-0 pointer-events-none" />

      {/* Elegant Header */}
      <div className="z-10 absolute top-12 text-center w-full">
        <h1 className="text-2xl font-serif text-[#18181B] tracking-widest">L'Étoile</h1>
      </div>

      <Card className="z-10 w-full max-w-sm p-8 rounded-2xl shadow-sm border-zinc-100 bg-white/80 backdrop-blur-xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-[#18181B] mb-2">
            Bienvenue à la table {params.table_id.replace('t', '')}
          </h2>
          <p className="text-[#71717A] text-sm">
            Veuillez indiquer le nombre de couverts pour commencer.
          </p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Guest Counter */}
          <div className="flex items-center justify-between bg-zinc-50 p-2 rounded-xl border border-zinc-100">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-lg hover:bg-zinc-200 text-zinc-600"
              onClick={() => setGuests((p) => Math.max(1, p - 1))}
            >
              <Minus className="w-5 h-5" />
            </Button>
            <span className="text-3xl font-light text-[#18181B]">{guests}</span>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-lg hover:bg-zinc-200 text-zinc-600"
              onClick={() => setGuests((p) => Math.min(20, p + 1))}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>

          {/* Language Toggle */}
          <div className="flex justify-center border border-zinc-200 rounded-lg p-1 w-max mx-auto bg-zinc-50">
            <button
              onClick={() => setLang('FR')}
              className={`px-4 py-1 text-sm rounded-md transition-colors ${
                lang === 'FR' ? 'bg-white shadow-sm text-[#18181B] font-medium' : 'text-zinc-500'
              }`}
            >
              FR
            </button>
            <button
              onClick={() => setLang('EN')}
              className={`px-4 py-1 text-sm rounded-md transition-colors ${
                lang === 'EN' ? 'bg-white shadow-sm text-[#18181B] font-medium' : 'text-zinc-500'
              }`}
            >
              EN
            </button>
          </div>

          <Button
            className="w-full mt-4 bg-[#18181B] hover:bg-black text-white h-14 rounded-xl text-lg font-medium shadow-lg shadow-black/5"
            onClick={handleStart}
          >
            Découvrir le Menu
          </Button>
        </div>
      </Card>
    </div>
  )
}
