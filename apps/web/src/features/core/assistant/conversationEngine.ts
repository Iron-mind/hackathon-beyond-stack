import type { ConversationState } from './conversation'
import type { VoiceProfile } from './voiceProfile'

export function contextualReply(text: string, state: ConversationState, profile: VoiceProfile) {
  return { reply: (awaitReply(text, state, profile)), state }
}

function awaitReply(text: string, state: ConversationState, profile: VoiceProfile) {
  const { contextualReply: buildReply } = conversationModule
  return buildReply(text, state, profile)
}

import * as conversationModule from './conversation'
