/**
 * @module frontend/src/topics/images
 * @description Maps topics to image assets and fallback presentation.
 */

// Image library for the character panel. Files live in public/images/topics/.
// `focus` is the CSS object-position that keeps his face in frame when the
// picture is cropped to the panel. `fallback` marks a photo to use if a
// topic-specific file is not there yet.
//
// Until you add specific photos (see public/images/topics/README.txt) every
// entry points at one of the two supplied photos, so the panel always works.

const BASE = `${import.meta.env.BASE_URL}images/topics/`

const PORTRAIT = { file: 'official-portrait.jpg', focus: '50% 30%', alt: 'Mikhail Gorbachev, official portrait' }
const PODIUM = { file: 'podium.jpg', focus: '60% 25%', alt: 'Mikhail Gorbachev speaking at a podium' }
const REAGAN = { file: 'with-reagan.jpg', focus: '65% 40%', alt: 'Mikhail Gorbachev and Ronald Reagan' }
const HANDSHAKE = { file: 'handshake.jpg', focus: '50% 50%', alt: 'Gorbachev and Reagan shake hands at a summit' }
const YOUNG = { file: 'young.jpg', focus: '50% 30%', alt: 'Mikhail Gorbachev as a young man' }

export const IMAGES = {
  default: PORTRAIT,
  'cold-war': HANDSHAKE,
  reagan: REAGAN,
  reforms: PODIUM,
  'soviet-union': PODIUM,
  'early-life': YOUNG,
  // no suitable photo yet for these: they use the official portrait
  'berlin-wall': PORTRAIT,
  afghanistan: PORTRAIT,
  chernobyl: PORTRAIT,
  nobel: PORTRAIT,
  raisa: PORTRAIT,
  // To use a real photo for a topic, replace its entry, e.g.
  // nobel: { file: 'nobel.jpg', focus: '50% 25%', alt: 'Gorbachev receiving the Nobel Prize' },
}

export const FALLBACK_IMAGE = PORTRAIT

export function imageFor(key) {
  const img = IMAGES[key] ?? FALLBACK_IMAGE
  return { ...img, src: BASE + img.file }
}
