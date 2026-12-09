const express = require("express");
const mongoose = require("mongoose");
const responses = require("../../responses.json");
const Conversation = require("../../Conversation.js");
const {
    getContext,
    updateContext
} = require("../../contextManagement");
const { findBestMatch } = require("../../messageRecognition");
const { classifyIntent } = require("../../intentClassification");
const createAuthenticateUser = require("./authenticateUser");

const getImageDetails = (response) => {
    if (typeof response.image !== "string" || !/^[A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|avif)$/i.test(response.image)) {
        return {};
    }

    return {
        imageUrl: `/pictures/${response.image}`,
        imageAlt: typeof response.imageAlt === "string" ? response.imageAlt : "Historical image"
    };
};

function createChatRouter(jwtSecret) {
    const router = express.Router();
    const authenticateUser = createAuthenticateUser(jwtSecret);
    const createClarificationReply = (match) => {
        const topic = match.suggestedResponseKey
            .replace(/^(what|why|how|when|where|who) /, "")
            .replace(/\b\w/g, char => char.toUpperCase());

        return `I'm not sure I understood. Are you asking about ${topic}?`;
    };
    const selectResponse = (responseKey) => {
        const possibleResponses = responses[responseKey] || responses.default;

        const random = Math.random();
        let cumulativeProbability = 0;

        for (const response of possibleResponses) {
            cumulativeProbability += response.probability;

            if (random < cumulativeProbability) {
                return response;
            }
        }

        return possibleResponses[possibleResponses.length - 1];
    };
    // Select and return a reply without touching MongoDB.
    const replyToMessage = (message, context = null) => {
        const currentContext = {
            ...getContext(context)
        };
        const normalisedMessage = message.toLowerCase().trim();
            
        if (currentContext.pendingSuggestion) {
            if (/^(yes|yeah|yep|sure|correct|absolutely|okay|ok|alright|all right)$/i.test(normalisedMessage)) {
                const responseKey = currentContext.pendingSuggestion;
                const selectedResponse = selectResponse(responseKey);
                const classifiedIntent = classifyIntent(responseKey);
                const imageDetails = getImageDetails(selectedResponse);
            
                return {
                    reply: selectedResponse.reply,
                    ...imageDetails,
                    responseKey,
                    classifiedIntent,
                    confidence: 1,
                    isFollowUp: false,
                    followUpType: "clarification",
                    context: updateContext(
                        currentContext,
                        message,
                        responseKey,
                        classifiedIntent,
                        selectedResponse.reply
                    )
                };
            }
        
            if (/^(no|nope|not really|incorrect)$/i.test(normalisedMessage)) {
                return {
                    reply: "No problem. Could you rephrase your question?",
                    responseKey: "default",
                    classifiedIntent: "unknown",
                    confidence: 1,
                    isFollowUp: false,
                    followUpType: "clarification",
                    context: {
                        ...currentContext,
                        pendingSuggestion: null
                    }
                };
            }
        }
        
        if (currentContext.pendingSuggestion) {
            currentContext.pendingSuggestion = null;
        }

        const match = findBestMatch(message, currentContext);
                if (match.needsClarification && match.suggestedResponseKey) {
                    return {
                        reply: createClarificationReply(match),
                        suggestedResponseKey: match.suggestedResponseKey,
                        responseKey: "default",
                        classifiedIntent: match.classifiedIntent,
                        confidence: match.confidence,
                        isFollowUp: match.isFollowUp,
                        followUpType: match.followUpType,
                        context: {
                            ...currentContext,
                            pendingSuggestion: match.suggestedResponseKey
                        }
                    };
                }
        const responseKey = responses[match.responseKey]
            ? match.responseKey
            : "default";
        const selectedResponse = selectResponse(responseKey);
        const imageDetails = getImageDetails(selectedResponse);
        const suggestedResponseKey = selectedResponse.suggestion;

        return {
            reply: selectedResponse.reply,
            ...imageDetails,
            ...(suggestedResponseKey ? { suggestedResponseKey } : {}),
            responseKey,
            classifiedIntent: match.classifiedIntent,
            confidence: match.confidence,
            isFollowUp: match.isFollowUp,
            followUpType: match.followUpType,
            context: responseKey === "default"
                    ? {
                        ...currentContext,
                        pendingSuggestion: selectedResponse.suggestion || null
                    }
                    : updateContext(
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
