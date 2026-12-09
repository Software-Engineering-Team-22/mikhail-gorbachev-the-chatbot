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

    // Select and return a reply without touching MongoDB.
    const replyToMessage = (message, context = null) => {
        const currentContext = getContext(context);
        const match = findBestMatch(message, currentContext);
        const responseKey = responses[match.responseKey]
            ? match.responseKey
            : "default";
        const possibleResponses = responses[responseKey];

        const random = Math.random();
        let cumulativeProbability = 0;
        let selectedResponse = possibleResponses[possibleResponses.length - 1];

        for (const response of possibleResponses) {
            cumulativeProbability += response.probability;

            if (random < cumulativeProbability) {
                selectedResponse = response;
                break;
            }
        }

        return {
            reply: selectedResponse.reply,
            responseKey,
            classifiedIntent: match.classifiedIntent,
            confidence: match.confidence,
            isFollowUp: match.isFollowUp,
            followUpType: match.followUpType,
            context: updateContext(
                currentContext,
                message,
                responseKey,
                match.classifiedIntent,
                selectedResponse.reply
            )
        };
    };

    // Guest conversations are stateless between requests; context is supplied by the client.
    router.post("/chat", async (req, res) => {
        try {
            const { message, conversationId, context } = req.body;

            if (typeof message !== "string" || !message.trim()) {
                return res.status(400).json({
                    error: "A non-empty message is required."
                });
            }

            if (conversationId === "guest") {
                const result = replyToMessage(message.trim(), context);
                return res.json(result);
            }

            if (!mongoose.isValidObjectId(conversationId)) {
                return res.status(400).json({
                    error: "A valid conversation ID is required."
                });
            }

            return authenticateUser(req, res, async () => {
                try {
                    const conversation = await Conversation.findOne({
                        _id: conversationId,
                        userId: req.user.userId
                    });

                    if (!conversation) {
                        return res.status(404).json({
                            error: "Conversation not found."
                        });
                    }

                    const result = replyToMessage(message, conversation.context);
                    conversation.context = result.context;
                    await conversation.save();

                    delete result.context;
                    return res.json(result);
                } catch (error) {
                    console.error("Chat error:", error);
                    return res.status(500).json({
                        error: "Something went wrong while processing your message."
                    });
                }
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
