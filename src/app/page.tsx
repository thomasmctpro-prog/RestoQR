import { redirect } from 'next/navigation'

export default function Home() {
  // Redirect to a demonstration table for easy local development testing
  const DEMO_RESTO = 'demo-resto-' + Date.now().toString().slice(-4)
  const DEMO_TABLE = 'T1'
  redirect(`/${DEMO_RESTO}/table/${DEMO_TABLE}`)
}
