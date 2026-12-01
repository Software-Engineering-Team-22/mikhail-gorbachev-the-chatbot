const express = require("express");
const cors = require("cors");
const responses = require("../responses.json");

const app = express();
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.post("/api/chat", (req, res) => {
    const { message } = req.body;
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "A non-empty message is required." });
    }

    const userMessage = message.toLowerCase().trim();
    const response = responses[userMessage] || responses.default;
    return res.json(response);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});