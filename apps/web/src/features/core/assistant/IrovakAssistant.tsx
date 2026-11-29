import { useEffect, useRef, useState } from 'react'
import { Button } from '@/shared/ui'
import { countryName } from '../currencies'
import type { Country } from '../currencies'
import { speakText, stopSpeaking, detectLanguageFromText, detectVoiceProfile } from './voiceProfile'
import type { VoiceProfile } from './voiceProfile'
import { emergencyMessage, greeting, classifyNeed } from './conversation'
import { getContextualReply } from './conversationEngine'
import type { IrovakConversationState } from './conversation'
import './IrovakAssistant.css'

interface IrovakAssistantProps {
  country: Country | null
}

export function IrovakAssistant({ country }: IrovakAssistantProps) {
  const [open, setOpen] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [listening, setListening] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'assistant' | 'user'; text: string }[]>([])
  const [conversation, setConversation] = useState<IrovakConversationState>({})
  const [profile, setProfile] = useState<VoiceProfile>(() => detectVoiceProfile(country))
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    setProfile(detectVoiceProfile(country))
  }, [country])

  useEffect(() => {
    if (open && messages.length === 0) {
      const text = greeting(profile)
      setMessages([{ role: 'assistant', text }])
      if (voiceEnabled) speakText(text, profile)
    }
  }, [open, messages.length, profile, voiceEnabled])

  useEffect(() => () => stopSpeaking(), [])

  const submit = (text: string) => {
    const value = text.trim()
    if (!value) return

    const detected = detectLanguageFromText(value, profile)
    setProfile(detected)
    setMessages((current) => [...current, { role: 'user', text: value }])

    const need = classifyNeed(value)
    let reply: string

    if (need.urgent && need.category === 'Emergency') {
      const name = countryName(country) ?? undefined
      reply = emergencyMessage(detected, name, country === 'CO' ? '123' : country === 'AR' ? '107' : country === 'CL' ? '131' : country === 'MX' ? '911' : undefined)
    } else {
      reply = getContextualReply(value, conversation, detected).reply
    }

    setMessages((current) => [...current, { role: 'assistant', text: reply }])
    if (voiceEnabled) speakText(reply, detected)
    setInput('')
  }

  const toggleListening = () => {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Recognition) return

    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const recognition = new Recognition()
    recognition.lang = profile.locale
    recognition.interimResults = false
    recognition.continuous = false
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput(transcript)
      submit(transcript)
    }
    recognition.onend = () => setListening(false)
    recognition.onerror = () => setListening(false)
    recognitionRef.current = recognition
    stopSpeaking()
    recognition.start()
    setListening(true)
  }

  return (
    <>
      <button
        className="irovak-fab"
        type="button"
        aria-label="Abrir asistente IROVAK"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">☁</span>
      </button>
      {open && (
        <aside className="irovak-assistant" role="dialog" aria-label="Asistente IROVAK">
          <header className="irovak-assistant__header">
            <div>
              <strong>IROVAK</strong>
              <span>Family Care AI · {profile.language === 'en' ? 'English' : 'Español'}</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar">✕</button>
          </header>
          <div className="irovak-assistant__messages" aria-live="polite">
            {messages.map((message, index) => (
              <div className={`irovak-message irovak-message--${message.role}`} key={`${message.role}-${index}`}>
                {message.text}
              </div>
            ))}
          </div>
          <div className="irovak-assistant__composer">
            <button type="button" className={listening ? 'is-listening' : ''} onClick={toggleListening} aria-label={listening ? 'Detener grabación' : 'Hablar'}>🎙</button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') submit(input) }}
              placeholder={profile.language === 'en' ? 'Type or speak…' : 'Escribe o habla…'}
              aria-label="Mensaje"
            />
            <button type="button" onClick={() => submit(input)} aria-label="Enviar">➤</button>
          </div>
          <label className="irovak-assistant__voice">
            <input type="checkbox" checked={voiceEnabled} onChange={(event) => setVoiceEnabled(event.target.checked)} />
            {profile.language === 'en' ? ' Voice response' : ' Respuesta con voz'}
          </label>
        </aside>
      )}
    </>
  )
}
