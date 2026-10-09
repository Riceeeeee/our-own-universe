import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

type ExpiredLoveNote = {
  id: number
  storage_path: string
}

serve(async () => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data, error: fetchError } = await supabase
      .from('love_notes')
      .select('id,storage_path')
      .lte('expires_at', new Date().toISOString())
      .limit(100)

    if (fetchError) throw fetchError

    const expiredNotes = (data ?? []) as ExpiredLoveNote[]
    if (expiredNotes.length === 0) {
      return new Response(JSON.stringify({ deleted: 0 }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const { error: storageError } = await supabase.storage
      .from('love_notes')
      .remove(expiredNotes.map((note) => note.storage_path))

    if (storageError) throw storageError

    const { error: deleteError } = await supabase
      .from('love_notes')
      .delete()
      .in('id', expiredNotes.map((note) => note.id))

    if (deleteError) throw deleteError

    return new Response(JSON.stringify({ deleted: expiredNotes.length }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error: unknown) {
    const message = (error as { message?: string }).message || String(error)
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})
