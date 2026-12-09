const express = require("express");
const mongoose = require("mongoose");
const responses = require("../../responses.json");
const Conversation = require("../../Conversation.js");
const {
    getContext,
    updateContext
} = require("../../contextManagement");
const { findBestMatch } = require("../../messageRecognition");
const createAuthenticateUser = require("./authenticateUser");

function createChatRouter(jwtSecret) {
    const router = express.Router();
    const authenticateUser = createAuthenticateUser(jwtSecret);

    // Return a configured reply for the submitted chat message.
    router.post("/chat", authenticateUser, async (req, res) => {
        try {
            const { message, conversationId } = req.body;

            if (typeof message !== "string" || !message.trim()) {
                return res.status(400).json({
                    error: "A non-empty message is required."
                });
            }

            if (!mongoose.isValidObjectId(conversationId)) {
                return res.status(400).json({
                    error: "A valid conversation ID is required."
                });
            }

            const conversation = await Conversation.findOne({
                _id: conversationId,
                userId: req.user.userId
            });

            if (!conversation) {
                return res.status(404).json({
                    error: "Conversation not found."
                });
            }

            const context = getContext(conversation.context);
            const match = findBestMatch(message, context);
            const responseKey = responses[match.responseKey]
                ? match.responseKey
                : "default";
            const possibleResponses = responses[responseKey];

            const random = Math.random();
            let cumulativeProbability = 0;
            let selectedResponse = possibleResponses[
                possibleResponses.length - 1
            ];

            for (const response of possibleResponses) {
                cumulativeProbability += response.probability;

                if (random < cumulativeProbability) {
                    selectedResponse = response;
                    break;
                }
            }

            conversation.context = updateContext(
                context,
                message,
                responseKey,
                match.classifiedIntent,
                selectedResponse.reply
            );
            
            
            await conversation.save();

            return res.json({
                reply: selectedResponse.reply,
                responseKey,
                classifiedIntent: match.classifiedIntent,
                confidence: match.confidence,
                isFollowUp: match.isFollowUp,
                followUpType: match.followUpType
            });
        } catch (error) {
            console.error("Chat error:", error);

            return res.status(500).json({
                error: "Something went wrong while processing your message."
            });
        }
    });

    return router;
}

module.exports = createChatRouter;
