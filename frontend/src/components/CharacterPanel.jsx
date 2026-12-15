/**
 * @module frontend/src/components/CharacterPanel
 * @description Character information side panel for Gorbachev.
 */
import { useEffect, useState } from 'react'
import useConversationTopic from '../topics/useConversationTopic'
import useTransitionedTopic from '../topics/useTransitionedTopic'
import { imageFor, FALLBACK_IMAGE } from '../topics/images'

export default function CharacterPanel({ messages = [], conversationKey = '' }) {
  const topic = useConversationTopic(messages, conversationKey)
  const { shown, phase } = useTransitionedTopic(topic)
  const img = imageFor(shown.image)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [img.src])
  const src = failed ? imageFor('default').src : img.src
  const focus = failed ? FALLBACK_IMAGE.focus : img.focus

  return (
    <aside className="character" aria-label="Character information" data-topic={shown.id}>
      <div className="character__identity">
        <h2>Mikhail Gorbachev</h2>
        <div className="character__tags"><span>#history</span><span>#cool</span></div>
      </div>

      <div className={`character__stage is-${phase}`}>
        <img
          className="character__photo"
          src={src}
          alt={img.alt}
          style={{ objectPosition: focus }}
          draggable="false"
          onError={() => setFailed(true)}
        />
      </div>

      <figure className={`character__quote is-${phase}`} aria-live="polite">
        <figcaption>{shown.label}</figcaption>
        <blockquote>{shown.commentary}</blockquote>
      </figure>

      <p className="character__bio">Mikhail Gorbachev (1931–2022) was the last leader of the Soviet Union, known for introducing reforms that transformed the country and helped end the Cold War. He received the Nobel Peace Prize in 1990.</p>
    </aside>
  )
}
