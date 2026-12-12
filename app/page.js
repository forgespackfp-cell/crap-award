import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import AuthButton from '@/components/AuthButton'

export default async function Home() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'2rem',padding:'2rem',textAlign:'center'}}>
      <h1 style={{fontSize:'clamp(3rem,10vw,7rem)',fontWeight:900,color:'var(--gold-hi)',letterSpacing:'-.02em'}}>CRAP AWARD</h1>
      <p style={{color:'var(--dim)',maxWidth:500}}>Мы не любим пафос. Мы любим мразей и правду.</p>

      {user ? (
        <div style={{display:'flex',flexDirection:'column',gap:'1rem',alignItems:'center'}}>
          <p>Ты в помойке, <b style={{color:'var(--gold-hi)'}}>{user.user_metadata.preferred_username || user.email}</b> 👋</p>
          <AuthButton />
        </div>
      ) : (
        <Link href="/auth/email-login" style={{padding:'1rem 2.5rem',background:'linear-gradient(135deg,var(--gold-hi),var(--gold))',color:'#0c0a06',fontWeight:800,borderRadius:3,fontSize:'1rem'}}>
          ВОЙТИ / РЕГИСТРАЦИЯ
        </Link>
      )}
    </main>
  )
}
