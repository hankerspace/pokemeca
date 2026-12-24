import { useCallback, useEffect, useRef, useState } from 'react'
import { Pixel } from './Pixel'
import { localFrench, spoken } from './narration.ts'

const unavailable =
  'Aucune voix française locale. Installe une voix française sur cet appareil, puis réessaie.'
const failed = 'Lecture interrompue. Appuie sur Écouter pour réessayer.'

export function Reader({
  text,
  auto,
  label,
  active = true,
  delay = 0,
}: {
  text: string
  auto: boolean
  label: string
  active?: boolean
  delay?: number
}) {
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef<number | undefined>(undefined)
  const cleanup = useRef<(() => void) | null>(null)
  const stop = useCallback(() => {
    window.clearTimeout(pending.current)
    cleanup.current?.()
    cleanup.current = null
    setReading(false)
    setError('')
  }, [])

  const play = useCallback(() => {
    stop()
    const synth = window.speechSynthesis
    if (!synth || !window.SpeechSynthesisUtterance) {
      setError('Ce navigateur ne propose pas de lecture à voix haute.')
      return
    }
    let timer: number
    let utterance: SpeechSynthesisUtterance | undefined
    function release() {
      window.clearTimeout(timer)
      synth.removeEventListener('voiceschanged', start)
      if (utterance) utterance.onend = utterance.onerror = null
      cleanup.current = null
      setReading(false)
    }
    function start() {
      const voice = localFrench(synth.getVoices())
      if (!voice || utterance) return
      window.clearTimeout(timer)
      synth.removeEventListener('voiceschanged', start)
      const line = new SpeechSynthesisUtterance(spoken(text))
      utterance = line
      line.voice = voice
      line.lang = voice.lang
      line.rate = 0.88
      line.onend = release
      line.onerror = (event) => {
        release()
        setError(event.error === 'not-allowed' ? 'Appuie sur Écouter pour démarrer la lecture.' : failed)
      }
      timer = window.setTimeout(() => {
        stop()
        setError(failed)
      }, 45000)
      try {
        synth.speak(line)
      } catch {
        release()
        setError(failed)
      }
    }
    cleanup.current = () => {
      release()
      if (utterance) synth.cancel()
    }
    setReading(true)
    synth.addEventListener('voiceschanged', start)
    timer = window.setTimeout(() => {
      release()
      setError(unavailable)
    }, 1600)
    start()
  }, [stop, text])

  useEffect(() => {
    if (!active) return
    const synth = window.speechSynthesis
    synth?.getVoices()
    if (auto && !document.hidden) {
      if (delay) pending.current = window.setTimeout(play, delay)
      else play()
    }
    const onHide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      stop()
    }
  }, [active, auto, play, stop, delay])

  return (
    <>
      <button
        className="mini listen"
        aria-label={reading ? 'Arrêter la lecture' : label}
        aria-pressed={reading}
        onClick={reading ? stop : play}
      >
        <Pixel name={reading ? 'stop' : 'speaker'} size={23} />
        {reading ? 'Arrêter' : 'Écouter'}
      </button>
      {error && (
        <span className="read-error" role="status">
          {error}
        </span>
      )}
    </>
  )
}
