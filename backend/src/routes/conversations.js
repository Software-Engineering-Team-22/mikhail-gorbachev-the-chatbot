const express = require("express");
const mongoose = require("mongoose");
const Conversation = require("../../Conversation.js");
const createAuthenticateUser = require("./authenticateUser");

function createConversationsRouter(jwtSecret) {
    const router = express.Router();
    const authenticateUser = createAuthenticateUser(jwtSecret);

    // Conversation routes are authenticated and scoped to the current user.
    router.get("/conversations", authenticateUser, async (req, res) => {
        try {
            const conversations = await Conversation.find({ userId: req.user.userId });
            return res.json(conversations);
        } catch {
            return res.status(500).json({ error: "Could not retrieve conversations" });
        }
    });

    router.post("/conversations", authenticateUser, async (req, res) => {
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

    router.get("/conversations/user/:userId", authenticateUser, async (req, res) => {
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

    router.get("/conversations/:id", authenticateUser, async (req, res) => {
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

    router.put("/conversations/:id", authenticateUser, async (req, res) => {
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

    router.delete("/conversations/:id", authenticateUser, async (req, res) => {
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

    return router;
}

module.exports = createConversationsRouter;
