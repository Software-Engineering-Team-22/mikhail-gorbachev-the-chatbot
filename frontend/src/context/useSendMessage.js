/**
 * @module frontend/src/context/useSendMessage
 * @description React hook for sending chat messages and updating state.
 */
import { useCallback } from 'react'
import { replyDelayMs, titleFrom, uid } from '../utils'
import { API_BASE_URL, getMongoId, persistConversation, pictureFields, readResponse, wait } from './api'

// Everything about sending a chat message: add it to the thread, ask the server for a reply,
// hold the reply back for a natural "writing" time, and save signed-in conversations.
export default function useSendMessage({
  user,
  conversations,
  guestConvo,
  setConversations,
  setGuestConvo,
  setTypingFor,
  setTypingSince,
  setServerStatus,
}) {
  // Add a message to either the guest thread or a signed-in conversation.
  const appendMessage = useCallback((id, message) => {
    if (id === 'guest') {
      setGuestConvo((current) => ({
        ...current, // keeps the chat "context" the server sent back
        id: 'guest',
        title: 'Guest conversation',
        messages: [...(current?.messages ?? []), message],
      }))
      return
    }

    setConversations((current) => current.map((conversation) => (
      conversation.id === id
        ? {
            ...conversation,
            updatedAt: new Date().toISOString(),
            messages: [...conversation.messages, message],
          }
        : conversation
    )))
  }, [setConversations, setGuestConvo])

  // Ask the server for a reply; returns the AI message to show (a polite apology if it cannot be reached).
  const requestReply = useCallback(async (id, text, startedAt) => {
    let data
    try {
      // Signed-in chats are matched to their saved conversation on the server; guests send their own context.
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationId: id,
          ...(id === 'guest' ? { context: guestConvo?.context ?? null } : {}),
        }),
      })
      data = await readResponse(response, 'Could not get a chat response.')
      if (typeof data.reply !== 'string') {
        throw new Error('The chat response did not include a reply.')
      }
      setServerStatus('online')

      // The longer the reply, the longer it takes to "write": hold it back until that time has passed.
      // (The delay is counted from when the message was sent, so slow network time is not added on top.)
      const remaining = replyDelayMs(data.reply) - (Date.now() - startedAt)
      if (remaining > 0) await wait(remaining)

      return {
        data,
        message: {
          id: uid(),
          role: 'ai',
          text: data.reply,
          ...pictureFields(data), // the picture that goes with this reply, if the server sent one
          createdAt: new Date().toISOString(),
        },
      }
    } catch (error) {
      console.error('Message processing failed:', error)
      // fetch() rejects with a TypeError when the server cannot be reached at all.
      if (error instanceof TypeError) setServerStatus('offline')
      const remaining = replyDelayMs('') - (Date.now() - startedAt)
      if (remaining > 0) await wait(remaining)
      return {
        data,
        message: {
          id: uid(),
          role: 'ai',
          text: "Sorry, I couldn't get a response. Please try again.",
          createdAt: new Date().toISOString(),
        },
      }
    }
  }, [guestConvo, setServerStatus])

  // Add the user's message, request a reply, and persist signed-in conversations.
  return useCallback((convoId, text) => {
    const userMessage = { id: uid(), role: 'user', text, createdAt: new Date().toISOString() }
    let id = convoId
    let conversation
    let isNew = false

    if (!user) {
      id = 'guest'
      appendMessage(id, userMessage)
    } else {
      const current = conversations.find((item) => item.id === convoId)
      if (current) {
        conversation = {
          ...current,
          updatedAt: new Date().toISOString(),
          messages: [...current.messages, userMessage],
        }
      } else {
        id = getMongoId()
        isNew = true
        conversation = {
          id,
          title: titleFrom(text),
          updatedAt: new Date().toISOString(),
          messages: [userMessage],
        }
      }
      setConversations((list) => (
        isNew
          ? [conversation, ...list]
          : list.map((item) => item.id === id ? conversation : item)
      ))
    }

    const startedAt = Date.now()
    setTypingFor(id)
    setTypingSince(startedAt)

    void (async () => {
      let wasPersisted = false
      try {
        if (conversation) {
          await persistConversation(conversation, isNew)
          wasPersisted = true
        }
      } catch (error) {
        console.error('Could not save the user message:', error)
      }

      const { data, message: assistantMessage } = await requestReply(id, text, startedAt)
      appendMessage(id, assistantMessage)
      // Guests have no saved conversation, so the server hands the context back for the next message.
      if (id === 'guest' && typeof data?.context === 'object') {
        setGuestConvo((current) => ({ ...current, id: 'guest', context: data.context }))
      }

      if (conversation) {
        try {
          await persistConversation({
            ...conversation,
            updatedAt: assistantMessage.createdAt,
            messages: [...conversation.messages, assistantMessage],
          }, isNew && !wasPersisted)
        } catch (error) {
          console.error('Could not save the assistant message:', error)
        }
      }
      setTypingFor((current) => (current === id ? null : current))
      setTypingSince((current) => (current === startedAt ? null : current))
    })()

    return id
  }, [appendMessage, conversations, requestReply, setConversations, setGuestConvo, setTypingFor, setTypingSince, user])
}
