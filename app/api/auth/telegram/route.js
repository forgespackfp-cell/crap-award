import { createClient } from '@/lib/supabase-server'
import crypto from 'crypto'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN

export async function POST(req) {
  try {
    const data = await req.json()
    
    // Проверяем подпись от Telegram
    const checkString = Object.keys(data)
      .filter(key => key !== 'hash')
      .sort()
      .map(key => `${key}=${data[key]}`)
      .join('\n')
    
    const secret = crypto.createHash('sha256').update(BOT_TOKEN).digest()
    const hash = crypto.createHmac('sha256', secret).update(checkString).digest('hex')
    
    if (hash !== data.hash) {
      return Response.json({ ok: false, error: 'Invalid signature' }, { status: 403 })
    }
    
    // Проверяем свежесть данных (не старше 24 часов)
    if (Date.now() / 1000 - data.auth_date > 86400) {
      return Response.json({ ok: false, error: 'Data expired' }, { status: 403 })
    }
    
    // Работаем с Supabase
    const supabase = createClient()
    const telegramId = data.id.toString()
    
    // Ищем пользователя по telegram_id
    const { data: users } = await supabase.auth.admin.listUsers()
    let user = users?.users?.find(u => u.user_metadata?.telegram_id === telegramId)
    
    if (!user) {
      // Создаем нового пользователя
      const { data: newUser, error } = await supabase.auth.admin.createUser({
        email: `${telegramId}@telegram.crapaward.local`,
        password: crypto.randomUUID(),
        user_metadata: {
          telegram_id: telegramId,
          username: data.username || data.first_name,
          avatar_url: data.photo_url,
          provider: 'telegram'
        }
      })
      
      if (error) throw error
      user = newUser.user
    }
    
    // Генерируем сессию
    const { data: sessionData } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: user.user_metadata.password || crypto.randomUUID()
    })
    
    return Response.json({ ok: true, user })
    
  } catch (err) {
    console.error('Telegram auth error:', err)
    return Response.json({ ok: false, error: err.message }, { status: 500 })
  }
}
