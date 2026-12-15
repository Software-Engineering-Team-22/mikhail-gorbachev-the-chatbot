/**
 * @module frontend/src/topics/useConversationTopic
 * @description React hook that identifies and tracks the active topic.
 */
import { useMemo, useRef } from 'react'
import { chooseTopic, topicById } from './identify'
import { DEFAULT_TOPIC } from './topics'

// Returns the topic record (image key + commentary) for the conversation.
// Only the last few messages are looked at; the result object is stable
// (same reference) until the topic id actually changes, so consumers don't
// re-render or re-animate for ordinary new messages.
export default function useConversationTopic(messages, conversationKey) {
  const state = useRef({ key: conversationKey, id: DEFAULT_TOPIC.id })
  if (state.current.key !== conversationKey) state.current = { key: conversationKey, id: DEFAULT_TOPIC.id }

  const last = messages[messages.length - 1]
  const sig = `${conversationKey}|${messages.length}|${last?.id ?? ''}`
  return useMemo(() => {
    state.current.id = chooseTopic(messages, state.current.id)
    return topicById(state.current.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig])
}
