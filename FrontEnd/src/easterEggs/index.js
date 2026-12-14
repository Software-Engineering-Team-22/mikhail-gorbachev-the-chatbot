// Hidden phrases typed into the message box. They are handled entirely in the browser:
// the text is never sent to the API and never added to the conversation.

// "1984" (George Orwell): a surveillance camera looks around the screen.
export const isOrwellCode = (text) => text.trim() === '1984'
