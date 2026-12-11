const express = require("express");
const mongoose = require("mongoose");
const responses = require("../../responses.json");
const Conversation = require("../../Conversation.js");
const {
    detectFollowUp,
    getContext,
    isGenericFollowUp,
    updateContext
} = require("../../contextManagement");
const { findBestMatch } = require("../../messageRecognition");
const { classifyIntent } = require("../../intentClassification");
const createAuthenticateUser = require("./authenticateUser");

const TOPIC_RESPONSE_SEQUENCES = [
    [
        "tell me about your family",
        "did you work on a farm",
        "what was your family life like",
        "who was your wife",
        "do you have children",
        "did you have grandchildren"
    ],
    [
        "what is glasnost",
        "why did you introduce glasnost",
        "what were the benefits of glasnost",
        "tell me more about glasnost"
    ],
    [
        "what is perestroika",
        "why did you introduce perestroika",
        "what did perestroika change",
        "tell me more about perestroika"
    ],
    [
        "what happened at chernobyl",
        "why was chernobyl important",
        "how did you respond to chernobyl",
        "tell me more about chernobyl"
    ],
    [
        "what was the cold war",
        "what happened at reykjavik",
        "why did the reykjavik summit fail",
        "tell me more about the reykjavik summit",
        "what was the inf treaty",
        "who was ronald reagan"
    ],
    [
        "what did you think of the berlin wall",
        "why did the berlin wall fall",
        "tell me more about the berlin wall"
    ],
    [
        "what happened in afghanistan",
        "why did you withdraw from afghanistan",
        "tell me more about afghanistan"
    ],
    [
        "when did the soviet union collapse",
        "why did the soviet union collapse",
        "tell me more about the soviet union"
    ]
];

const HISTORICAL_INTENTS = new Set([
    "identity",
    "family_background",
    "personal_life",
    "early_life",
    "personality",
    "political_career",
    "leadership",
    "glasnost",
    "perestroika",
    "chernobyl",
    "cold_war_diplomacy",
    "eastern_europe",
    "achievements",
    "foreign_policy",
    "soviet_union_dissolution",
    "cold_war",
    "soviet_economy",
    "soviet_society",
    "domestic_politics",
    "public_opinion",
    "legacy",
    "philosophy",
    "everyday_life",
    "hypothetical",
    "pets_and_animals"
]);

const HISTORICAL_RESPONSE_KEYS = new Set([
    "do you have children",
    "tell me something interesting"
]);

/**
 * Check whether a response key belongs to a historical or biographical subject.
 * @param {string} responseKey
 * @returns {boolean}
 */
const isHistoricalTopic = (responseKey) =>
    HISTORICAL_INTENTS.has(classifyIntent(responseKey)) ||
    HISTORICAL_RESPONSE_KEYS.has(responseKey);

/**
 * Return the ordered answer sequence containing a key, or a one-answer sequence.
 * @param {string} responseKey
 * @returns {string[]}
 */
const getTopicSequence = (responseKey) =>
    TOPIC_RESPONSE_SEQUENCES.find(keys => keys.includes(responseKey)) || [responseKey];

/**
 * Clear progress for a suggested topic so accepting its offer starts that topic anew.
 * @param {object} context
 * @param {string} responseKey
 * @returns {object}
 */
const restartTopicProgression = (context, responseKey) => {
    const topicResponses = new Set(getTopicSequence(responseKey));
    const completed = Array.isArray(context.completedTopicResponses)
        ? context.completedTopicResponses
        : [];

    return {
        ...context,
        completedTopicResponses: completed.filter(key => !topicResponses.has(key))
    };
};

/**
 * Seed context around a pending topic suggestion so follow-up questions refer to it.
 * @param {object} context
 * @param {string} responseKey
 * @returns {object}
 */
const createSuggestedTopicContext = (context, responseKey) => ({
    ...restartTopicProgression(context, responseKey),
    currentTopic: responseKey,
    currentIntent: classifyIntent(responseKey),
    previousQuestion: responseKey,
    previousResponseKey: responseKey,
    previousResponse: null,
    pendingSuggestion: null
});

/**
 * Select one suggestion uniformly from a non-empty candidate list.
 * @param {Array<object>} suggestions
 * @returns {object}
 */
const chooseRandomSuggestion = (suggestions) =>
    suggestions[Math.floor(Math.random() * suggestions.length)];

/**
 * Pick the next uncompleted answer for a historical topic.
 * A direct question can advance to its requested depth; broad follow-ups advance one step.
 * @param {string} responseKey
 * @param {string} message
 * @param {object} context
 * @returns {{responseKey: string, completedTopicResponses: string[]}|null}
 */
const resolveOrderedResponse = (responseKey, message, context) => {
    const sequence = getTopicSequence(responseKey);
    const completed = Array.isArray(context.completedTopicResponses)
        ? context.completedTopicResponses
        : [];
    const lastCompletedIndex = sequence.reduce(
        (lastIndex, key, index) => completed.includes(key) ? index : lastIndex,
        -1
    );
    const requestedIndex = sequence.indexOf(responseKey);
    const isBroadFollowUp = isGenericFollowUp(message);
    const shouldAdvance = isBroadFollowUp ||
        completed.includes(responseKey) ||
        requestedIndex <= lastCompletedIndex;
    const responseIndex = shouldAdvance
        ? sequence.findIndex((key, index) =>
            index > lastCompletedIndex && !completed.includes(key))
        : requestedIndex;

    if (responseIndex === -1) {
        return null;
    }

    return {
        responseKey: sequence[responseIndex],
        completedTopicResponses: sequence.slice(0, responseIndex + 1)
    };
};

/**
 * Turn a canonical response key into a readable topic label for a prompt.
 * @param {string} responseKey
 * @returns {string}
 */
const getSuggestedTopic = (responseKey) =>
    responseKey
        .replace(/^(what is|what was|tell me about|what did you think of|who was) /, "")
        .replace(/\b\w/g, char => char.toUpperCase());

/**
 * Randomly choose a suggested historical topic different from the current one.
 * @param {string|null} currentResponseKey
 * @param {string|null} previousSuggestionKey
 * @returns {{suggestion: string, reply: string}|null}
 */
const getAlternativeSuggestion = (currentResponseKey, previousSuggestionKey) => {
    const currentSequence = currentResponseKey
        ? getTopicSequence(currentResponseKey)
        : [];
    const suggestions = responses.default.filter(response =>
        response.suggestion &&
        !currentSequence.includes(response.suggestion) &&
        response.suggestion !== previousSuggestionKey &&
        isHistoricalTopic(response.suggestion)
    );

    return suggestions.length ? chooseRandomSuggestion(suggestions) : null;
};

/**
 * Expose a validated backend-served image URL and its accessible description.
 * @param {object} response
 * @returns {{imageUrl?: string, imageAlt?: string}}
 */
const getImageDetails = (response) => {
    if (typeof response.image !== "string" || !/^\/pictures\/[A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|avif)$/i.test(response.image)) {
        return {};
    }

    return {
        imageUrl: response.image,
        imageAlt: typeof response.imageAlt === "string" ? response.imageAlt : "Historical image"
    };
};

/**
 * Create the chat router and its request-scoped response helpers.
 * @param {string} jwtSecret Secret used by authentication middleware.
 * @returns {import("express").Router}
 */
function createChatRouter(jwtSecret) {
    const router = express.Router();
    const authenticateUser = createAuthenticateUser(jwtSecret);
    /**
     * Format the clarification question for a runner-up response match.
     * @param {{suggestedResponseKey: string}} match
     * @returns {string}
     */
    const createClarificationReply = (match) => {
        const topic = match.suggestedResponseKey
            .replace(/^(what|why|how|when|where|who) /, "")
            .replace(/\b\w/g, char => char.toUpperCase());

        return `I'm not sure I understood. Are you asking about "${topic}"?`;
    };
    /**
     * Return the first authored reply variant for a response key.
     * @param {string} responseKey
     * @returns {object}
     */
    const selectResponse = (responseKey) => {
        const possibleResponses = responses[responseKey] || responses.default;
        return possibleResponses[0];
    };
    /**
     * Randomly choose a fallback reply, each of which offers a different topic.
     * @param {object} context
     * @returns {object}
     */
    const selectSuggestionResponse = (context) => {
        const suggestion = getAlternativeSuggestion(
            context.previousResponseKey,
            context.lastSuggestedResponseKey
        );
        if (suggestion) {
            return suggestion;
        }

        return chooseRandomSuggestion(responses.default);
    };
    /**
     * Save the latest answer and the topic progression state in conversation context.
     * @param {object|null} context
     * @param {string} message
     * @param {string} responseKey
     * @param {string} classifiedIntent
     * @param {string} responseText
     * @param {string[]} completedTopicResponses
     * @returns {object}
     */
    const updateResponseContext = (
        context,
        message,
        responseKey,
        classifiedIntent,
        responseText,
        completedTopicResponses
    ) => {
        const updatedContext = updateContext(
            context,
            message,
            responseKey,
            classifiedIntent,
            responseText
        );

        updatedContext.completedTopicResponses = [
            ...new Set([
                ...(Array.isArray(context.completedTopicResponses)
                    ? context.completedTopicResponses
                    : []),
                ...completedTopicResponses
            ])
        ];
        return updatedContext;
    };
    /**
     * Tell the user a historical topic is exhausted and offer a different topic.
     * @param {object} context
     * @param {object} match
     * @param {string} responseKey
     * @returns {object}
     */
    const createExhaustedTopicReply = (context, match, responseKey) => {
        const suggestion = getAlternativeSuggestion(
            responseKey,
            context.lastSuggestedResponseKey
        );

        return {
            reply: `Sorry, mate, I can't tell you any more about that off the top of my head. If you'd like to find out more, try looking it up on Wikipedia.${suggestion
                ? ` Would you like to talk about "${getSuggestedTopic(suggestion.suggestion)}" instead?`
                : ""}`,
            ...(suggestion ? { suggestedResponseKey: suggestion.suggestion } : {}),
            responseKey: "default",
            classifiedIntent: "unknown",
            confidence: match.confidence,
            isFollowUp: match.isFollowUp,
            followUpType: match.followUpType,
            context: {
                ...context,
                pendingSuggestion: suggestion?.suggestion || null,
                lastSuggestedResponseKey: suggestion?.suggestion || context.lastSuggestedResponseKey
            }
        };
    };
    // Select and return a reply without touching MongoDB.
    /**
     * Resolve one message into a reply and an updated context object.
     * @param {string} message
     * @param {object|null} [context=null]
     * @returns {{
     *   reply: string,
     *   responseKey: string,
     *   classifiedIntent: string,
     *   confidence: number,
     *   isFollowUp: boolean,
     *   followUpType: string,
     *   context: object,
     *   imageUrl?: string,
     *   imageAlt?: string,
     *   suggestedResponseKey?: string
     * }}
     */
    const replyToMessage = (message, context = null) => {
        const currentContext = {
            ...getContext(context)
        };
        const normalisedMessage = message.toLowerCase().trim();
            
        if (currentContext.pendingSuggestion) {
            if (/^(yes|yeah|yep|sure|correct|absolutely|okay|ok|alright|all right)$/i.test(normalisedMessage)) {
                const suggestionKey = currentContext.pendingSuggestion;
                const suggestionContext = isHistoricalTopic(suggestionKey)
                    ? restartTopicProgression(currentContext, suggestionKey)
                    : currentContext;
                const progression = isHistoricalTopic(suggestionKey)
                    ? resolveOrderedResponse(suggestionKey, message, suggestionContext)
                    : {
                        responseKey: suggestionKey,
                        completedTopicResponses: []
                    };
                if (!progression) {
                    return createExhaustedTopicReply(currentContext, {
                        confidence: 1,
                        isFollowUp: false,
                        followUpType: "clarification"
                    }, suggestionKey);
                }

                const responseKey = progression.responseKey;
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
                    context: updateResponseContext(
                        suggestionContext,
                        message,
                        responseKey,
                        classifiedIntent,
                        selectedResponse.reply,
                        progression.completedTopicResponses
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
            const suggestedContext = createSuggestedTopicContext(
                currentContext,
                currentContext.pendingSuggestion
            );
            if (detectFollowUp(message, suggestedContext).isFollowUp) {
                Object.assign(currentContext, suggestedContext);
            } else {
                currentContext.pendingSuggestion = null;
            }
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
                    pendingSuggestion: match.suggestedResponseKey,
                    lastSuggestedResponseKey: match.suggestedResponseKey
                }
            };
        }
        const previousTopicKey = currentContext.previousResponseKey;
        const matchedResponseKey = responses[match.responseKey]
            ? match.responseKey
            : "default";
        const continuingCurrentTopic = isGenericFollowUp(message) &&
            isHistoricalTopic(previousTopicKey) &&
            !getTopicSequence(previousTopicKey).includes(match.responseKey);
        const responseKey = continuingCurrentTopic
            ? previousTopicKey
            : matchedResponseKey;
        const progression = isHistoricalTopic(responseKey)
            ? resolveOrderedResponse(responseKey, message, currentContext)
            : {
                responseKey,
                completedTopicResponses: []
            };
        if (!progression) {
            return createExhaustedTopicReply(currentContext, match, responseKey);
        }

        const selectedResponse = progression.responseKey === "default"
            ? selectSuggestionResponse(currentContext)
            : selectResponse(progression.responseKey);
        const imageDetails = getImageDetails(selectedResponse);
        const suggestedResponseKey = selectedResponse.suggestion;
        const selectedIntent = classifyIntent(progression.responseKey);

        return {
            reply: selectedResponse.reply,
            ...imageDetails,
            ...(suggestedResponseKey ? { suggestedResponseKey } : {}),
            responseKey: progression.responseKey,
            classifiedIntent: selectedIntent,
            confidence: match.confidence,
            isFollowUp: match.isFollowUp,
            followUpType: match.followUpType,
            context: responseKey === "default"
                    ? {
                        ...currentContext,
                        pendingSuggestion: selectedResponse.suggestion || null,
                        lastSuggestedResponseKey: selectedResponse.suggestion ||
                            currentContext.lastSuggestedResponseKey
                    }
                    : updateResponseContext(
                        currentContext,
                        message,
                        progression.responseKey,
                        selectedIntent,
                        selectedResponse.reply,
                        progression.completedTopicResponses
                    )
        };
    };

    // Guest conversations are stateless between requests; context is supplied by the client.
    /**
     * Validate a chat request, reply for guests, or load and save an owned conversation.
     * @param {import("express").Request} req
     * @param {import("express").Response} res
     * @returns {Promise<import("express").Response|void>}
     */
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

            /**
             * Load the authenticated conversation, save its new context, and send the reply.
             * @returns {Promise<import("express").Response|void>}
             */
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
