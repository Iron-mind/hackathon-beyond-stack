import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import type { Country } from '../currencies'
import { detectLanguageFromText, detectVoiceProfile, speakText, stopSpeaking } from './voiceProfile'
import type { VoiceProfile } from './voiceProfile'
import { contextualReply, emergencyMessage, greeting, isEmergency } from './conversation'
import type { ConversationState } from './conversation'
import './IrovakAssistant.css'

interface IrovakAssistantProps { country: Country | null }
interface RecognitionResultEvent { results: ArrayLike<ArrayLike<{ transcript: string }>> }
interface RecognitionErrorEvent { error: string }
interface RecognitionController {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: RecognitionResultEvent) => void) | null
  onend: (() => void) | null
  onerror: ((event: RecognitionErrorEvent) => void) | null
  start(): void
  stop(): void
}
type RecognitionConstructor = new () => RecognitionController

function recognitionConstructor() {
  const browser = window as Window & { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition
}

export function IrovakAssistant({ country }: IrovakAssistantProps) {
  const [open, setOpen] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [listening, setListening] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [messages, setMessages] = useState<{ role: 'assistant' | 'user'; text: string }[]>([])
  const [profile, setProfile] = useState<VoiceProfile>(() => detectVoiceProfile(country))
  const conversation = useRef<ConversationState>({})
  const recognition = useRef<RecognitionController | null>(null)
  const messagesEnd = useRef<HTMLDivElement>(null)

  useEffect(() => setProfile(detectVoiceProfile(country)), [country])
  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ block: 'nearest' })
  }, [messages])
  useEffect(() => () => {
    recognition.current?.stop()
    stopSpeaking()
  }, [])

  const respond = (text: string) => {
    const value = text.trim()
    if (!value) return
    const detected = detectLanguageFromText(value, profile)
    setProfile(detected)
    setMessages((current) => [...current, { role: 'user', text: value }])
    const reply = isEmergency(value)
      ? emergencyMessage(detected)
      : contextualReply(value, conversation.current, detected)
    setMessages((current) => [...current, { role: 'assistant', text: reply }])
    if (voiceEnabled) speakText(reply, detected)
    setInput('')
    setError('')
  }

  const toggleListening = () => {
    if (listening) {
      recognition.current?.stop()
      setListening(false)
      return
    }
    const Recognition = recognitionConstructor()
    if (!Recognition) {
      setError('Tu navegador no admite reconocimiento de voz. Puedes escribir tu mensaje.')
      return
    }
    try {
      const controller = new Recognition()
      controller.lang = profile.locale
      controller.interimResults = false
      controller.continuous = false
      controller.onresult = (event) => respond(event.results[0][0].transcript)
      controller.onend = () => setListening(false)
      controller.onerror = (event) => {
        setListening(false)
        setError(event.error === 'not-allowed'
          ? 'No tenemos permiso para usar el micrófono. Revisa los permisos del navegador.'
          : 'No pude captar el audio. Inténtalo otra vez o escribe tu mensaje.')
      }
      recognition.current = controller
      stopSpeaking()
      controller.start()
      setListening(true)
      setError('')
    } catch {
      setListening(false)
      setError('No pude iniciar el micrófono. Comprueba el permiso e inténtalo otra vez.')
    }
  }

  const toggleOpen = () => {
    setOpen((current) => {
      const next = !current
      if (!next) {
        recognition.current?.stop()
        stopSpeaking()
        setListening(false)
      }
      if (next && messages.length === 0) {
        const welcome = greeting(profile)
        setMessages([{ role: 'assistant', text: welcome }])
        if (voiceEnabled) speakText(welcome, profile)
      }
      return next
    })
  }

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => setInput(event.target.value)
  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') respond(input)
  }

  return (
    <>
      <button className="irovak-fab" type="button" aria-label={open ? 'Cerrar asistente IROVAK' : 'Abrir asistente IROVAK'} aria-expanded={open} aria-controls="irovak-assistant" onClick={toggleOpen}>
        <span aria-hidden="true">☁</span>
      </button>
      {open && <aside id="irovak-assistant" className="irovak-assistant" role="dialog" aria-label="Asistente IROVAK">
        <header className="irovak-assistant__header">
          <div><strong>IROVAK</strong><span>Family Care AI · {profile.language === 'en' ? 'English' : 'Español'}</span></div>
          <button type="button" onClick={toggleOpen} aria-label="Cerrar asistente">✕</button>
        </header>
        <div className="irovak-assistant__messages" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => <div className={`irovak-message irovak-message--${message.role}`} key={`${message.role}-${index}`}>{message.text}</div>)}
          <div ref={messagesEnd} />
        </div>
        {error && <p className="irovak-assistant__error" role="status">{error}</p>}
        <div className="irovak-assistant__composer">
          <button type="button" className={listening ? 'is-listening' : ''} onClick={toggleListening} aria-label={listening ? 'Detener micrófono' : 'Hablar'} aria-pressed={listening}>🎙</button>
          <input value={input} onChange={onInputChange} onKeyDown={onInputKeyDown} placeholder={profile.language === 'en' ? 'Type or speak…' : 'Escribe o habla…'} aria-label="Mensaje" />
          <button type="button" onClick={() => respond(input)} aria-label="Enviar mensaje">➤</button>
        </div>
        <label className="irovak-assistant__voice"><input type="checkbox" checked={voiceEnabled} onChange={(event) => setVoiceEnabled(event.target.checked)} />{profile.language === 'en' ? ' Reply with voice' : ' Responder con voz'}</label>
      </aside>}
    </>
  )
}
