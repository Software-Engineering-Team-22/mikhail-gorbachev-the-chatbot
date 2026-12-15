/**
 * @module frontend/src/topics/topics
 * @description Defines topic metadata and historical conversation content.
 */

// One record per topic. The sidebar's image AND commentary both come from the
// record that the topic engine selects, so they can never get out of step.
//
//   id          unique name
//   label       small caption above the commentary ("On the Cold War")
//   image       key in images.js
//   commentary  first person, 1-3 sentences
//   keywords    phrase -> weight. Matched on whole words/phrases (lower case).
//
// To add a topic: add a record here (and, if you have a new photo, an entry in
// images.js). Nothing else needs to change.

export const DEFAULT_TOPIC = {
  id: 'default',
  label: 'In my own words',
  image: 'default',
  commentary:
    'Glasnost begins with an open conversation. Ask me anything you like.',
  keywords: {},
}

export const TOPICS = [
  {
    id: 'cold-war',
    label: 'On the Cold War',
    image: 'cold-war',
    commentary:
      'The tensions between East and West defined much of my political career. Yet dialogue eventually became more powerful than confrontation.',
    keywords: {
      'cold war': 4, 'east and west': 3, 'arms race': 3, nuclear: 2, superpower: 2,
      superpowers: 2, 'iron curtain': 3, nato: 2, 'warsaw pact': 3, tension: 1, tensions: 1,
    },
  },
  {
    id: 'perestroika',
    label: 'On perestroika',
    image: 'reforms',
    commentary:
      'I believed the Soviet Union needed fundamental reform. The changes I introduced, however, went further than many anticipated.',
    keywords: {
      perestroika: 5, reform: 3, reforms: 3, restructuring: 3, 'economic reform': 3,
      'soviet economy': 3, economy: 1, 'planned economy': 2, 'everyday life': 1,
    },
  },
  {
    id: 'glasnost',
    label: 'On glasnost',
    image: 'reforms',
    commentary:
      'Glasnost means openness. A government should not be afraid of its people speaking their minds.',
    keywords: {
      glasnost: 5, openness: 3, 'free speech': 3, 'freedom of speech': 3, censorship: 2,
      transparency: 2, press: 1,
    },
  },
  {
    id: 'reagan',
    label: 'On Ronald Reagan',
    image: 'reagan',
    commentary:
      'Our relationship began in an atmosphere of deep mistrust, but eventually developed into a historic diplomatic partnership.',
    keywords: {
      reagan: 5, 'ronald reagan': 5, 'the americans': 2, america: 1, american: 1, usa: 1,
      'united states': 2, washington: 1, 'us relations': 3, reykjavik: 3, summit: 2,
      'geneva summit': 3, sdi: 3, 'strategic defense': 3,
    },
  },
  {
    id: 'arms-control',
    label: 'On arms control',
    image: 'cold-war',
    commentary:
      'At Reykjavik in 1986 we came remarkably close to far-reaching agreements. The INF Treaty of 1987 then eliminated an entire class of missiles.',
    keywords: {
      inf: 4, 'inf treaty': 5, treaty: 2, disarmament: 3, missiles: 3, 'nuclear weapons': 3,
      'nuclear war': 3, 'arms control': 4, reykjavik: 2,
    },
  },
  {
    id: 'soviet-union',
    label: 'On the Soviet Union',
    image: 'soviet-union',
    commentary:
      'I became General Secretary in 1985, and in 1990 the first and only President of the Soviet Union. It dissolved in December 1991, and I resigned on 25 December.',
    keywords: {
      'soviet union': 4, ussr: 4, soviet: 2, kremlin: 2, moscow: 2, communist: 2, communism: 2,
      collapse: 3, dissolution: 3, 'broke up': 2, 'general secretary': 3,
      coup: 3, 'august coup': 4, 'become leader': 4, 'became leader': 4, yeltsin: 3, 'last leader': 3,
    },
  },
  {
    id: 'berlin-wall',
    label: 'On the Berlin Wall',
    image: 'berlin-wall',
    commentary:
      'The Wall opened on 9 November 1989. I supported the changes in Eastern Europe, and the principle that nations should determine their own futures.',
    keywords: {
      'berlin wall': 5, berlin: 3, germany: 2, german: 2, 'east germany': 3, reunification: 3,
      '1989': 2, wall: 1,
    },
  },
  {
    id: 'afghanistan',
    label: 'On Afghanistan',
    image: 'afghanistan',
    commentary:
      'Soviet forces withdrew from Afghanistan in 1989, ending the military intervention. Sometimes recognising the need to change course is essential.',
    keywords: { afghanistan: 5, afghan: 4, withdraw: 2, withdrawal: 2, soldiers: 2, 'the war': 1 },
  },
  {
    id: 'chernobyl',
    label: 'On Chernobyl',
    image: 'chernobyl',
    commentary:
      'Chernobyl, in April 1986, showed why openness, accurate information and government accountability matter so much.',
    keywords: { chernobyl: 5, nuclear: 1, radiation: 3, reactor: 3, disaster: 2, accident: 2, ukraine: 1 },
  },
  {
    id: 'nobel',
    label: 'On the Nobel Prize',
    image: 'nobel',
    commentary:
      'I received the Nobel Peace Prize in 1990. Diplomacy can achieve what confrontation cannot.',
    keywords: { nobel: 5, 'peace prize': 5, prize: 3, award: 2, 1990: 2, honour: 1, honor: 1 },
  },
  {
    id: 'early-life',
    label: 'On my early years',
    image: 'early-life',
    commentary:
      'I was born in 1931 in Privolnoye, in the Stavropol region, into a peasant family. Before the Kremlin, there were fields, tractors and very long working days.',
    keywords: {
      born: 3, childhood: 4, 'early life': 5, 'grew up': 4, 'where are you from': 4, parents: 3,
      grandfather: 3, farm: 3, farming: 3, village: 3, stavropol: 4, privolnoye: 5, school: 2,
      studied: 2, study: 2, university: 2, 'free time': 2, hobbies: 2, 'when were you born': 5, komsomol: 3, 'enter politics': 4, combine: 2, harvester: 2, law: 1, 'moscow state': 2,
    },
  },
  {
    id: 'raisa',
    label: 'On my family',
    image: 'raisa',
    commentary:
      'Raisa and I met at Moscow State University and married in 1953. Our daughter Irina was born in 1957. I was fortunate to have Raisa by my side throughout my life.',
    keywords: {
      raisa: 5, wife: 4, married: 3, marriage: 3, family: 3, daughter: 3, irina: 4,
      children: 3, grandchildren: 3,
    },
  },
]
