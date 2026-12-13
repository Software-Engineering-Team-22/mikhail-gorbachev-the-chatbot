Photos for the character sidebar
================================
Which photo shows for which topic is set in src/topics/images.js
(topic -> image key -> file). Wording of the commentary is in src/topics/topics.js.

Currently only two photos exist (see images.js), so several topics
share them. To give a topic its own photo:
  1. Drop the file in this folder (JPG, about 1000-1400 px wide, under ~300 KB).
  2. In src/topics/images.js replace that topic's entry, e.g.
       reagan: { file: 'reagan.jpg', focus: '50% 25%', alt: 'Gorbachev and Reagan' },
     `focus` = which part stays in view when cropped (x% y%), keep his face inside.
Suggested files: cold-war.jpg, reforms.jpg, reagan.jpg, soviet-union.jpg, early-life.jpg,
chernobyl.jpg, nobel.jpg, berlin-wall.jpg, afghanistan.jpg, raisa.jpg, default.jpg
Check the licence of each photo (e.g. Wikimedia Commons or Reagan Library files) before adding it.
If a file is missing the panel falls back to the default photo.
