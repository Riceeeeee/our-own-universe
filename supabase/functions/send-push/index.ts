import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import webpush from "npm:web-push"

const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type PushSubscriptionRow = {
  id: number
  subscription: {
    endpoint: string
    keys: {
      p256dh: string
      auth: string
    }
  }
  user_name?: string
}

webpush.setVapidDetails(
  'mailto:your-email@example.com',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
)

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload = await req.json()
    let { record } = payload
    const { table } = payload

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    if (table === 'love_notes') {
      const noteId = Number(record?.id)
      if (!Number.isInteger(noteId) || noteId <= 0) {
        return new Response(JSON.stringify({ error: 'Invalid love note id' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const { data: savedNote, error: noteError } = await supabase
        .from('love_notes')
        .select('id,sender_name,recipient_name,caption')
        .eq('id', noteId)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle()

      if (noteError || !savedNote) {
        return new Response(JSON.stringify({ error: 'Love note not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      record = savedNote
    }

    // Lấy tất cả subscriptions trừ người gửi (nếu có thông tin người gửi)
    const { data: subscriptions } = await supabase
      .from('push_subscriptions')
      .select('*')
    
    if (!subscriptions) return new Response('No subscriptions found', { status: 200, headers: corsHeaders })

    let title = 'Our Own Universe'
    let body = 'Có cập nhật mới!'
    let url = '/'

    if (table === 'memories') {
      title = 'Kỷ niệm mới từ ' + record.created_by
      body = record.title
      url = '/#museum'
    } else if (table === 'mood_logs') {
      title = record.user_name + ' vừa cập nhật'
      body = record.content
      url = '/'
    } else if (table === 'love_notes') {
      title = 'Lời nhắn tay mới từ ' + record.sender_name + ' 💌'
      body = record.caption || 'Chạm để xem điều người ấy gửi bạn'
      url = '/?note=' + record.id + '#love-note'
    } else if (table === 'diary_entries') {
      title = `${record.author_name} vừa viết nhật ký Ngày ${record.day_number} 📖`
      body = record.content
      url = '/#diary'
    }

    const notificationPayload = JSON.stringify({
      title,
      body,
      url
    })

    const targetSubscriptions = table === 'love_notes'
      ? subscriptions.filter((sub: PushSubscriptionRow) => sub.user_name === record.recipient_name)
      : table === 'diary_entries'
        ? subscriptions.filter((sub: PushSubscriptionRow) => sub.user_name !== record.author_name)
        : subscriptions

    const sendPromises = targetSubscriptions.map((sub: PushSubscriptionRow) => {
      // Không gửi cho chính mình nếu biết user_name (tùy chọn)
      if (record.created_by === sub.user_name || record.user_name === sub.user_name) {
         // return Promise.resolve(); 
      }
      
      return webpush.sendNotification(sub.subscription, notificationPayload)
        .catch((err: unknown) => {
          console.error('Error sending push:', err)
          const statusCode = (err as { statusCode?: number }).statusCode
          if (statusCode === 410) {
            // Subscription has expired or is no longer valid
            return supabase.from('push_subscriptions').delete().eq('id', sub.id)
          }
        })
    })

    await Promise.all(sendPromises)

    return new Response('Notifications sent', { status: 200, headers: corsHeaders })
  } catch (error: unknown) {
    const message = (error as { message?: string }).message || String(error)
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
