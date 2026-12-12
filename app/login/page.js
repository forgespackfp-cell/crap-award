'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  // Загружаем скрипт Telegram Widget после монтирования компонента
  useEffect(() => {
    if (!document.getElementById('telegram-widget')) {
      const script = document.createElement('script')
      script.src = 'https://telegram.org/js/telegram-widget.js?22'
      script.async = true
      script.id = 'telegram-widget'
      script.setAttribute('data-telegram-login', 'crapaward_auth2_bot') // Твой бот!
      script.setAttribute('data-size', 'large')
      script.setAttribute('data-onauth', 'onTelegramAuth')
      script.setAttribute('data-request-access', 'write')
      
      // Глобальная функция для обработки ответа от Telegram
      window.onTelegramAuth = function(user) {
        handleTelegramLogin(user)
      }
      
      const container = document.getElementById('tg-login-container')
      if (container) {
        container.appendChild(script)
      }
    }
  }, [])

  async function handleEmailLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

      if (signInError) {
        if (signInError.message.includes('Invalid login credentials')) {
          const { error: signUpError } = await supabase.auth.signUp({ email, password })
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

  async function handleTelegramLogin(user) {
    setLoading(true)
    setError('')
    
    try {
      const res = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      })
      
      const data = await res.json()
      
      if (data.ok) {
        router.refresh()
        router.push('/')
      } else {
        setError(data.error || 'Ошибка входа через Telegram')
      }
    } catch (err) {
      setError('Ошибка соединения с сервером')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{background:'#15110a',padding:'2rem',borderRadius:8,border:'1px solid #2b2314',width:'100%',maxWidth:400}}>
        <h2 style={{color:'#f5c542',marginBottom:'1.5rem',textAlign:'center'}}>ВХОД / РЕГИСТРАЦИЯ</h2>
        
        {/* Контейнер для кнопки Telegram */}
        <div id="tg-login-container" style={{ marginBottom: '1.5rem', textAlign: 'center' }}></div>
        
        <div style={{ display: 'flex', alignItems: 'center', margin: '1rem 0' }}>
          <div style={{ flex: 1, height: '1px', background: '#2b2314' }}></div>
          <span style={{ padding: '0 10px', color: '#9a8c6e', fontSize: '0.8rem' }}>ИЛИ EMAIL</span>
          <div style={{ flex: 1, height: '1px', background: '#2b2314' }}></div>
        </div>

        <form onSubmit={handleEmailLogin}>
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
        </form>
        
        <p style={{marginTop:'1rem',color:'#9a8c6e',fontSize:'0.8rem',textAlign:'center'}}>
          Нет аккаунта? Он создастся автоматически
        </p>
      </div>
    </div>
  )
}
