# Backend

The backend is an Express API for the Mikhail Gorbachev chatbot. It provides account authentication, persistent user conversations, and local message matching for curated Gorbachev-themed responses.

The chat system does not currently call Gemini or another external AI API. It uses normalized text, aliases, TF-IDF cosine similarity, typo correction, intent classification, and conversation context to select a response from `responses.json`.

## Requirements

- Node.js
- npm
- MongoDB, or a MongoDB Atlas connection string

The backend dependencies are:

- `express` - HTTP server and routing
- `mongoose` - MongoDB models and queries
- `bcrypt` - password hashing
- `jsonwebtoken` - signed 7-day session cookies
- `cookie-parser` - reads the authentication cookie
- `cors` - allows credentialed requests from the configured frontend
- `dotenv` - loads environment variables from `.env`

## Setup

From the repository root:

```bash
cd backend
npm install
npm start
```

The default server address is `http://localhost:5000`.

Use `npm test` to run the Node test runner suite.

## JSDoc documentation

Backend source files use JSDoc module and function comments. Generate the complete frontend and backend documentation from the repository root:

```bash
npm install
npm run docs
```

Open `docs/index.html` after the build. JSDoc configuration includes `frontend/src` and `backend`.

## Environment Variables

Create or update `backend/.env` with:

```dotenv
MONGODB_URI=replace-with-URI
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173
PORT=5000
GEMINI_API_KEY=
```

- `MONGODB_URI` - MongoDB connection string. Falls back to the local database shown above.
- `JWT_SECRET` - JWT signing secret. It is required when `NODE_ENV=production` and otherwise has a development-only fallback.
- `FRONTEND_URL` - allowed CORS origin. Defaults to `http://localhost:5173`.
- `PORT` - HTTP port. Defaults to `5000`.
- `NODE_ENV=production` - enables secure, cross-site cookie settings and requires `JWT_SECRET`.
- `GEMINI_API_KEY` - currently reserved for future use; no backend code reads or calls it.

Keep real secrets out of source control and use environment-specific values in deployed environments.

## Capabilities

- Registers and logs in users.
- Hashes passwords with bcrypt at cost 12.
- Restores a session from an HTTP-only JWT cookie.
- Lists, creates, reads, updates, and deletes conversations.
- Scopes conversations to the authenticated user.
- Stores message history and conversation context in MongoDB.
- Matches exact phrases, aliases, misspellings, and fuzzy wording.
- Resolves short and pronoun-based follow-up questions from previous context.
- Uses the first curated reply for a matched key, then delivers historical follow-ups in a fixed order. Short acknowledgements such as “okay” continue the current historical topic. Only exhausted historical topics get an exhaustion reply, which randomly suggests another available topic. Unmatched messages also receive a random topic offer.
- Returns matching metadata, including intent, confidence, and follow-up details.
- Serves images from `pictures/` and displays them when a selected response references one.

## API Routes

All routes are under `/api`.

| Method | Route | Authentication | Purpose |
|---|---|---|---|
| `POST` | `/register` | No | Create an account with email and password |
| `POST` | `/login` | No | Verify credentials and set the session cookie |
| `POST` | `/logout` | No | Clear the session cookie |
| `GET` | `/auth/me` | Yes | Restore the current user's public profile |
| `GET` | `/conversations` | Yes | List the current user's conversations |
| `POST` | `/conversations` | Yes | Create or restore a conversation |
| `GET` | `/conversations/user/:userId` | Yes | List conversations for the matching user ID |
| `GET` | `/conversations/:id` | Yes | Get one owned conversation |
| `PUT` | `/conversations/:id` | Yes | Update an owned conversation's title and messages |
| `DELETE` | `/conversations/:id` | Yes | Delete an owned conversation |
| `POST` | `/chat` | Yes | Generate a response for a conversation |

Chat requests use a JSON body such as:

```json
{
  "message": "What is glasnost?",
  "conversationId": "mongo-object-id"
}
```

Successful chat responses include `reply`, `responseKey`, `classifiedIntent`, `confidence`, `isFollowUp`, and `followUpType`.
Some responses also include `imageUrl` and `imageAlt`; these images are static backend assets and cannot be uploaded through the chat.
Image files are stored in `backend/pictures/` and served at `/pictures/<filename>` from the backend, independent of the process's working directory. When the frontend and backend use different hosts, set `VITE_API_URL` in the frontend build environment to the backend's base URL (for example, `https://api.example.com`) so chat requests and images use the correct server.

## File Guide

### Application Entry Point

- `src/server.js` - Loads environment variables, connects to MongoDB, creates the Express app, configures CORS, JSON and cookie parsing, mounts routers, and listens on the configured port.

### Routes

- `src/routes/auth.js` - Implements registration, login, logout, and session profile routes.
- `src/routes/authenticateUser.js` - Express middleware that validates the `token` cookie and adds `req.user`.
- `src/routes/conversations.js` - Implements CRUD routes for conversations and ensures data is scoped to the signed-in user.
- `src/routes/chat.js` - Validates chat requests, loads the owned conversation, finds a response, updates conversation context, and returns the reply with match metadata.
- `pictures/` - Stores static image files served from `/pictures/`.

### Database Models

- `User.js` - Mongoose schema for users. Stores a unique lower-cased email and bcrypt password hash.
- `Conversation.js` - Mongoose schema for a user's title, messages, timestamps, and latest conversational context.

### Message Matching

- `intentClassification.js` - Maps known phrases and response keys to broad intent categories such as identity, family, diplomacy, or legacy.
- `contextManagement.js` - Detects follow-up questions, resolves pronouns and short questions against previous context, and stores the latest topic and response.
- `messageRecognition.js` - Compatibility entry point that exports the message-recognition API from `messageRecognition/index.js`.
- `messageRecognition/index.js` - Coordinates normalization, exact matching, typo correction, TF-IDF ranking, confidence thresholds, and follow-up fallback behavior.
- `messageRecognition/config.js` - Defines conservative match thresholds and mappings between questions/intents and response keys.
- `messageRecognition/phraseCatalog.js` - Builds canonical response mappings, alias mappings, response-key sets, and the vocabulary used by recognition.
- `messageRecognition/phraseAliases.js` - Curates alternate wording for existing response keys.
- `messageRecognition/textProcessing.js` - Normalizes text and provides Levenshtein, similarity, and Jaro-Winkler string operations.
- `messageRecognition/tfidf.js` - Builds TF-IDF vectors and ranks response-catalog entries using cosine similarity.
- `messageRecognition/typoCorrection.js` - Suggests and applies unambiguous corrections for likely misspellings.

### Response and Test Data

- `responses.json` - Curated Gorbachev chatbot replies. Each response key contains one or more reply variants; the first is used, and related follow-ups advance through the ordered topic sequences. Image fields use their served `/pictures/<filename>` URL. The files are stored in `backend/pictures/`. Unknown matches use `default`.
- `test/messageRecognition.test.js` - Node test runner coverage for normalization, exact aliases, typo correction, follow-up context, intent routing, additional categories, and fallback behavior.

### Project Files

- `package.json` - Package metadata, runtime dependencies, `npm start`, and `npm test` scripts.
- `package-lock.json` - Reproducible npm dependency resolution.
- `.env` - Local environment configuration; contains deployment credentials and should be kept private.
