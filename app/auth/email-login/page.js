'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

// ЗАПРЕЩАЕМ статическую генерацию! Эта страница рендерится только в браузере.
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function EmailLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  // Ждём монтирования в браузере, чтобы избежать SSR-ошибок
  useEffect(() => {
    setMounted(true)
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    if (!mounted) return
    
    setLoading(true)
    setError('')
    
    try {
      const supabase = createClient()
      
      // Пробуем войти
      const { error: signInError } = await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })

      if (signInError) {
        // Если не вышло - регистрируем
        if (signInError.message.includes('Invalid login credentials')) {
          const { error: signUpError } = await supabase.auth.signUp({ 
            email, 
            password 
          })
          
          if (signUpError) {
            setError(signUpError.message)
          } else {
            await supabase.auth.signInWithPassword({ email, password })
            router.refresh()
            router.push('/')
          }
        } else {
          setError(signInError.message)
        }
      } else {
        router.refresh()
        router.push('/')
      }
    } catch (err) {
      setError('Ошибка: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Пока не смонтировалось - показываем пустой фон (чтобы SSR не падал)
  if (!mounted) {
    return <div style={{minHeight:'100vh', background:'#0c0a06'}} />
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <form onSubmit={handleLogin} style={{background:'#15110a',padding:'2rem',borderRadius:8,border:'1px solid #2b2314',width:'100%',maxWidth:400}}>
        <h2 style={{color:'#f5c542',marginBottom:'1.5rem',textAlign:'center'}}>ВХОД / РЕГИСТРАЦИЯ</h2>
        
        <input 
          type="email" 
          placeholder="Email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
          style={{width:'100%',padding:'0.8rem',marginBottom:'1rem',background:'#0c0a06',border:'1px solid #2b2314',color:'#efe6d0',borderRadius:4}}
        />
        
        <input 
          type="password" 
          placeholder="Пароль (мин. 6 символов)" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          disabled={loading}
          style={{width:'100%',padding:'0.8rem',marginBottom:'1rem',background:'#0c0a06',border:'1px solid #2b2314',color:'#efe6d0',borderRadius:4}}
        />
        
        {error && <p style={{color:'#ff4444',marginBottom:'1rem',fontSize:'0.9rem'}}>{error}</p>}
        
        <button 
          type="submit" 
          disabled={loading} 
          style={{
            width:'100%', padding:'0.8rem',
            background: loading ? '#555' : 'linear-gradient(135deg,#f5c542,#d4a017)',
            color:'#0c0a06', fontWeight:800, border:'none', borderRadius:4,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'ЗАГРУЗКА...' : 'ВОЙТИ ИЛИ СОЗДАТЬ АККАУНТ'}
        </button>
        
        <p style={{marginTop:'1rem',color:'#9a8c6e',fontSize:'0.8rem',textAlign:'center'}}>
          Нет аккаунта? Он создастся автоматически
        </p>
      </form>
    </div>
  )
}
