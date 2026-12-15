## Run it

Start the backend in one terminal:

```bash
cd ../backend
npm start
```

In another terminal, start the frontend:

```bash
npm install
npm run dev
```

The backend listens on port 5000. Then open the URL Vite prints. The frontend calls the backend directly at
`http://localhost:5000` (set `VITE_API_URL` to point it somewhere else).

## What works

- **Chat**: type and press Enter or the cathedral send button (disabled while the box is empty). The backend selects a reply based on the submitted message.
- **New conversation**: the welcome screen; "Say hello" or your first message creates a saved conversation.
- **Conversations drawer**: the "Conversations" button in the header. "Manage" opens History. History and Settings pages have no side bar (use "Back to conversation").
- **Character panel**: click "Mikhail Gorbachev" in the header.
- **History**: search, select rows, select-all (with mixed state), clear selection, delete with confirmation, success notice.
- **Account settings**: text size Standard / Large (changes chat text and the preview), sign out, links.
- **Accounts**: Register creates an account in the backend (then you sign in). Signing in starts a cookie session that is
  restored when you reload. Log out (profile menu or settings) shows the signed-out welcome screen, where chatting works
  but isn't saved.
- **Saved data**: conversations are stored in the backend database. Only the text-size preference is kept in the
  browser's `localStorage`.

## Images

Placeholders are shown for now

- `gorbachev.jpg`: portrait (small avatars + large panel image)
- `user.png`: users avatar

## Chat timing, status and timestamps

- **Response timer**: replies are held back for `REPLY_BASE_MS + reply length × REPLY_MS_PER_CHAR` (max `REPLY_MAX_MS`),
  all in `src/utils.js`. While waiting, the chat shows `Writing… · N s`; once the reply arrives it shows `· 3.2 s`
  next to its timestamp. The time is worked out from the two saved timestamps, so it survives a reload and needs no backend change.
- **Server state icon** (`src/components/ServerStatus.jsx`): green *Online* / amber *Checking…* / red *Offline*. The app
  checks `GET /api/auth/me` every 15 s (any answer below 500 = up) and also reacts to failed chat requests,
  the browser going offline/online, and the tab becoming visible again.
- **Timestamps**: a time under every message (hover for the full date), plus Today / Yesterday / date dividers.
- **Scroll bar**: the conversation window's scroll bar shows while scrolling or hovering and fades after about a second.
- **Chat requests** (`POST /api/chat`) send `{ message, conversationId }` with the login cookie. Signed-in chats use their
  saved conversation id; guests use `"guest"` and send back the `context` the server returned with the previous reply,
  so follow-up questions work without an account. The reply's `reply` text is all the interface needs.

## Pictures, silhouette and password recovery

- **Avatars**: the chat, chat header, start screen and profile button look for `public/images/gorbachev.jpg` and
  `public/images/user.png`. Until those files exist a stock person icon is shown (no initials).
- **Character panel**: Gorbachev's profile silhouette is drawn in code (`src/components/silhouetteData.js`,
  `Silhouette.jsx`) and the name, tags and biography sit on top of it. The panel is up to 480 px wide.
- **Forgot your password?** opens `/forgot-password`. It sends `POST /api/forgot-password` with `{ email }` and then shows
  "Check your email" whether or not an account exists. The backend does not have that route yet, so no email is sent
  until it is added; a 404 is treated like success, a network failure or a 5xx shows an error. The page where the emailed
  link leads (choosing a new password) is not built yet.

## Hidden feature: "1984"

Typing exactly `1984` (spaces around it are ignored) in the message box does not send anything. Instead a retro surveillance
camera slides in from the bottom-right corner, looks around for about five seconds and slips away again. The text never reaches
the API or the conversation. It works for guests and signed-in users and can be repeated. Typing it again while the camera is
out is ignored, and with "reduce motion" switched on in the system the camera only fades in and out. Code:
`src/easterEggs/index.js` (the phrase), `src/components/SurveillanceCamera.jsx` and `src/styles/camera.css` (the camera);
the interception is in `Composer.jsx`.

## JSDoc documentation

The frontend source in `src/` uses JSDoc module and symbol comments. To generate the project documentation from the repository root:

```bash
npm install
npm run docs
```

Open `docs/index.html` after the documentation build completes. The frontend modules are under `frontend/src/`, and the backend modules are under `backend/`.
