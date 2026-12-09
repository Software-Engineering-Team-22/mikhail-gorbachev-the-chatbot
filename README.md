# Chat with Mikhail Gorbachev

An interactive, web-based chatbot application that allows users to engage in simulated conversations with historical figures, beginning with **Mikhail Gorbachev**, the last leader of the Soviet Union.

The application provides an engaging and accessible way to explore history through interactive conversations. Users can ask questions, discuss significant historical events, and learn about influential figures through AI-generated dialogue.

By combining conversational AI with historical context, the platform offers an entertaining and interactive approach to learning about the past.

## Getting Started

### Prerequisites

Make sure you have Node.js and npm installed.

### Running the Application

**1. Start the backend**

Open a terminal and run:

```bash
cd ../backend
npm start
```

**2. Start the frontend**

Open a second terminal and run:

```bash
cd ../frontend
npm run dev
```

**3. Open the application**

The backend runs on port `5000`. Once the frontend has started, open the URL provided by Vite in your browser.

The frontend communicates with the backend through Vite's `/api` proxy.

## Features

### Chat
- Send messages by pressing Enter or clicking the send button.
- The send button is disabled when the message field is empty.
- The backend selects a response based on the submitted message.

### Conversations
- Start a new conversation from the welcome screen.
- Use the **Say Hello** button or send a first message to create a saved conversation.
- Access previous conversations through the Conversations drawer.

### Character Panel
- Click **Mikhail Gorbachev** in the header to open the character information panel.

### Conversation History
- Search through previous conversations.
- Select individual conversations or use the select-all option.
- Clear selected conversations.
- Delete conversations with a confirmation prompt.
- Receive a success notification after deletion.

### Account Settings
- Switch between Standard and Large text sizes.
- Preview text size changes before applying them.
- Sign out of your account.
- Access available settings and links.

### Authentication
- User authentication using JSON Web Tokens (JWT).
- Passwords securely hashed using bcrypt before being stored.
- User credentials stored in a MongoDB Atlas database.
- Registration and login functionality.
- Users can sign out through the profile menu or account settings.

### Navigation
- Access the Conversations drawer from the header.
- Select **Manage** to open the History page.
- The History and Settings pages do not display the sidebar.
- Use **Back to Conversation** to return to the chat.

## Technologies Used

- **Frontend:** Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcrypt hashing
- **Data Storage:** MongoDB Atlas and browser localStorage
- **Communication:** API requests through the Vite `/api` proxy

## Backend Documentation

See [backend/README.md](backend/README.md) for backend setup, environment variables, API routes, capabilities, and a guide to every source file.

## Data Storage

MongoDB Atlas is used to store user credentials and account information. Passwords are hashed using bcrypt before being stored, rather than saving them as plain text.

Browser `localStorage` is used to store:
- Account-related preferences
- Text size settings

To reset locally stored application data, clear the site's stored browser data.
