Browser tests (Playwright) against a stand-in API (mock-api.cjs, port 5000). No real backend needed.
From the project folder, with Playwright installed:
  node tests/e2e.cjs tests      main suite (chat, avatars, panel, header, history)
  node tests/bugs.cjs tests     conversation highlight + avatar loading/retry
  node tests/sidebar.cjs tests  dynamic character sidebar
  node tests/camera.cjs tests   1984 easter egg
  node tests/pictures.cjs tests pictures that come with replies
Screenshots are written next to the scripts.
