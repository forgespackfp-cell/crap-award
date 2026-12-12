'use client'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AuthButton() {
  const router = useRouter()
  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.refresh()
  }
  return (
    <button onClick={logout} style={{padding:'.7rem 1.8rem',background:'transparent',border:'1px solid var(--dim)',color:'var(--cream)',borderRadius:3,cursor:'pointer',fontWeight:700}}>
      ВЫЙТИ
    </button>
  )
}
