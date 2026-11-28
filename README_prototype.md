## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints 

## What works

- **Chat**: type and press Enter / the ↑ button (disabled while empty). A mock reply appears after a short "typing" delay.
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


