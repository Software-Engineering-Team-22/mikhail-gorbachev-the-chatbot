import { Portrait } from './Avatar'

export default function CharacterPanel() {
  return (
    <aside className="character" aria-label="Character information">
      <Portrait />
      <div className="character__identity">
        <h2>Mikhail Gorbachev</h2>
        <div className="character__tags">
          <span>#history</span>
          <span>#cool</span>
        </div>
      </div>
      <p className="character__bio">
        Mikhail Gorbachev (1931–2022) was the last leader of the Soviet Union, known for introducing reforms that
        transformed the country and helped end the Cold War. He received the Nobel Peace Prize in 1990.
      </p>
    </aside>
  )
}
