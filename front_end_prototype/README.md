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

The backend listens on port 5000. Then open the URL Vite prints. In development, the frontend sends both API requests and picture requests through Vite's proxy to the backend server.

For a frontend and backend running on different machines, set `VITE_API_URL` to the backend base URL (for example, `https://api.example.com`). In development, this configures Vite's `/api` and `/pictures` proxies; in production, it configures the frontend's API and picture URLs. The backend serves pictures from its `backend/pictures/` directory at `/pictures/<filename>`. Without this setting, production expects the frontend and backend to share an origin.

## What works

- **Chat**: type and press Enter / the ↑ button (disabled while empty). The backend selects a reply based on the submitted message.
- **New conversation**: the welcome screen; "Say hello" or your first message creates a saved conversation.
- **Conversations drawer**: the "Conversations" button in the header . "Manage" opens History. History and Settings pages have no side bar (use "Back to conversation").
- **Character panel**: click "Mikhail Gorbachev" in the header.
- **History**: search, select rows, select-all (with mixed state), clear selection, delete with confirmation, success notice.
- **Account settings**: text size Standard / Large (changes chat text and the preview), sign out, links.
- **Fake auth**: any email containing `@` and any password signs in; Register works the same. Log out (profile menu or
  settings) shows the signed-out welcome screen, where chatting works but isn't saved.
- Data (conversations, account, text size) is stored in `localStorage`. To reset, clear site data.

## Images

Placeholders are shown for now

- `gorbachev.jpg`: portrait (small avatars + large panel image)
- `user.png`: users avatar
