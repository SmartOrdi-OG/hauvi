import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/lang'

/** QR-Code mit der Handy-Kamera lesen. Bilder bleiben auf dem Gerät (nichts wird hochgeladen).
 *  jsQR wird erst beim Öffnen geladen, damit es die App nicht größer macht.
 *  `accept` prüft den Inhalt; liefert es null, wird weiter gescannt. */
export default function QrScanner({ accept, onResult, onClose }: {
  accept: (text: string) => string | null
  onResult: (value: string) => void
  onClose: () => void
}) {
  const { tr } = useLang()
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  const [wrong, setWrong] = useState(false)

  useEffect(() => {
    let stream: MediaStream | null = null
    let raf = 0
    let stopped = false
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) return setError(tr('cameraUnavailable'))
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      } catch {
        return setError(tr('cameraDenied'))
      }
      if (stopped) return stream.getTracks().forEach((t) => t.stop())
      const v = video.current!
      v.srcObject = stream
      await v.play().catch(() => {})
      const { default: jsQR } = await import('jsqr')
      const tick = () => {
        if (stopped) return
        if (ctx && v.readyState >= 2 && v.videoWidth) {
          const scale = Math.min(1, 640 / v.videoWidth)
          canvas.width = Math.round(v.videoWidth * scale)
          canvas.height = Math.round(v.videoHeight * scale)
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const hit = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })
          if (hit?.data) {
            const value = accept(hit.data)
            if (value) { stopped = true; onResult(value); return }
            setWrong(true)
          }
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    start()
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      stream?.getTracks().forEach((t) => t.stop())
    }
    // nur beim Öffnen starten
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="stack" role="dialog" aria-label={tr('scanQr')}>
      {error ? <p className="error">{error}</p> : (
        <>
          <video ref={video} playsInline muted
            style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 14, background: '#000' }} />
          <p className="muted">{wrong ? tr('qrNotInvite') : tr('scanHint')}</p>
        </>
      )}
      <button type="button" className="btn secondary" onClick={onClose}>{tr('cancel')}</button>
    </div>
  )
}
