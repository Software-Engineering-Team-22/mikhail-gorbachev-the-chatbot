const express = require("express");
const cors = require("cors");
const responses = require("../responses.json");
const mongoose = require("mongoose");
const Conversation = require("../Conversation.js");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const User = require("../User.js");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

dotenv.config();

// Load database and token settings, requiring an explicit signing key in production.
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/gorbachev";
if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured in production");
}
const jwtSecret = process.env.JWT_SECRET || "development-only-change-this-secret";

// Configure JSON bodies, cookie parsing, and credentialed frontend requests.
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 5000;
const databaseRoutes = new Set([
  "/api/register",
  "/api/auth/me",
  "/api/login",
]);

// Do not accept requests until account and conversation storage is available.
app.use((req, res, next) => {
  const needsDatabase = databaseRoutes.has(req.path) || req.path.startsWith("/api/conversations");
  if (needsDatabase && mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: "Database is unavailable" });
  }
  next();
});

// Verify the session cookie and attach its user identity to the request.
const authenticateUser = (req, res, next) => {
  const token = req.cookies?.token

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  try {
    req.user = jwt.verify(token, jwtSecret)
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

// Create accounts after validating credentials and hashing the password.
app.post('/api/register', async (req, res) => {
  try {
    const rawEmail = req.body?.email
    const password = req.body?.password
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 4) {
      return res.status(400).json({ error: 'A valid email and a password of at least 4 characters are required' })
    }

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      email,
      password: hashedPassword
    })

    res.status(201).json({
      message: 'Account created successfully',
      userId: user._id,
      email: user.email
    })

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email already registered' })
    }
    res.status(500).json({ error: 'Registration failed' })
  }
});

// Return the signed-in user's public profile for session restoration.
app.get('/api/auth/me', authenticateUser, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('_id email')

    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }

    res.json({
      user: {
        id: user._id,
        email: user.email
      }
    })
  } catch (error) {
    res.status(500).json({ error: 'Authentication check failed' })
  }
})

// Check credentials and issue an HTTP-only session cookie.
app.post('/api/login', async (req, res) => {
  try {
    const rawEmail = req.body?.email
    const password = req.body?.password
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password required' })
    }

    const user = await User.findOne({ email })

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { userId: user._id },
      jwtSecret,
      { expiresIn: '7d' }
    )

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    })

    res.json({
      message: 'Login successful',
      userId: user._id,
      email: user.email
    })

  } catch (error) {
    res.status(500).json({ error: 'Login failed' })
  }
});

// Clear the session cookie when the user signs out.
app.post('/api/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  })

  res.json({ message: 'Logged out successfully' })
});

// Conversation routes are authenticated and scoped to the current user.
app.get('/api/conversations', authenticateUser, async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.userId })
    res.json(conversations)
  } catch {
    res.status(500).json({ error: 'Could not retrieve conversations' })
  }
});
app.post("/api/conversations", authenticateUser, async (req, res) => {
    try {
        const { id, title, messages } = req.body;
        if (typeof title !== "string" || !Array.isArray(messages)) {
            return res.status(400).json({ error: "A title and message list are required" });
        }
        if (id && !mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid conversation ID" });
        }
        const conversation = new Conversation({
            ...(id ? { _id: id } : {}),
            userId: req.user.userId,
            title,
            messages,
        });

        await conversation.save();
        return res.status(201).json(conversation);
    } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({ error: "Conversation already exists" });
            }
            return res.status(500).json({ error: error.message });
        }
});

app.get("/api/conversations/user/:userId", authenticateUser, async (req, res) => {
    try {
        if (req.params.userId !== String(req.user.userId)) {
            return res.status(403).json({ error: "Forbidden" });
        }
        const conversations = await Conversation.find({ userId: req.params.userId });
        return res.json(conversations);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.get("/api/conversations/:id", authenticateUser, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: "Invalid conversation ID" });
        }
        const conversation = await Conversation.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });
        if (!conversation) {
            return res.status(404).json({ error: "Conversation not found" });
        }
        return res.json(conversation);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.put("/api/conversations/:id", authenticateUser, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: "Invalid conversation ID" });
        }
        const { title, messages } = req.body;
        if (typeof title !== "string" || !Array.isArray(messages)) {
            return res.status(400).json({ error: "A title and message list are required" });
        }
        const conversation = await Conversation.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.userId },
            { $set: { title, messages } },
            { new: true, runValidators: true }
        );
        if (!conversation) {
            return res.status(404).json({ error: "Conversation not found" });
        }
        return res.json(conversation);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.delete("/api/conversations/:id", authenticateUser, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ error: "Invalid conversation ID" });
        }
        const conversation = await Conversation.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId
        });
        if (!conversation) {
            return res.status(404).json({ error: "Conversation not found" });
        }
        return res.status(204).end();
    } catch {
        return res.status(500).json({ error: "Could not delete conversation" });
    }
});

// Return a configured reply for the submitted chat message.
app.post("/api/chat", (req, res) => {
    const { message } = req.body;
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "A non-empty message is required." });
    }

    const userMessage = message.toLowerCase().trim();
    const response = responses[userMessage] || responses.default;
    return res.json(response);
});

async function startServer() {
  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed; server not started:", error);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

startServer();
