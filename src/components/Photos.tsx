import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/** Fotos einer Meldung über kurzlebige signierte Links (Bucket ist privat). */
export default function Photos({ paths }: { paths: string[] }) {
  const [urls, setUrls] = useState<string[]>([])
  const key = paths.join('|')
  useEffect(() => {
    if (!supabase || !key) return
    supabase.storage.from('ticket-photos').createSignedUrls(key.split('|'), 600)
      .then(({ data }) => setUrls((data ?? []).map((d) => d.signedUrl).filter((u): u is string => !!u)))
  }, [key])
  if (urls.length === 0) return null
  return (
    <div className="thumbs">
      {urls.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer" className="thumb"><img src={u} alt="" /></a>)}
    </div>
  )
}
