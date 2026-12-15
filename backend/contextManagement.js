/**
 * @module backend/contextManagement
 * @description Conversation context, follow-up, and reference resolution helpers.
 */
const { classifyIntent } = require("./intentClassification");

const FOLLOW_UP_PATTERNS = [
    /^(why|how|when|where|who|what)\??$/,
    /^(tell me more|explain more|go on)$/,
    /^(okay|ok|alright|all right|sure|yes|yeah|yep|absolutely|continue)$/,
    /^(and|is that all|is that everything|anything else|what else)\??$/,
    /^(what about|and what about)\b/,
    /^(why is that(?: important)?|how so|what do you mean)$/,
    /^(what happened next|and then what)$/,
    /^(can you explain|could you explain)$/,
    /^(why did you|how did you|what did you)\b/
];

const GENERIC_FOLLOW_UP_PROMPTS = [
    /^(why|how|when|where|who|what)$/,
    /^(tell me more|explain more|go on)$/,
    /^(okay|ok|alright|all right|sure|yes|yeah|yep|absolutely|continue)$/,
    /^(and|is that all|is that everything|anything else|what else)$/,
    /^(what about|and what about)\b/,
    /^(why is that(?: important)?|how so|what do you mean)$/,
    /^(what happened next|and then what)$/,
    /^(can you explain|could you explain)$/,
    /^(why did you|how did you|what did you)$/
];

const REFERENCE_WORDS =
    /\b(it|its|that|this|he|she|they|them|his|her|their|there|those|these)\b/;

const NEW_TOPIC_PATTERNS = [
    /^(hello|hi|hey|good morning|good afternoon)\b/,
    /^(bye|goodbye|see you)\b/
];

/**
 * Check whether a message is a generic cue to continue the active topic.
 * @param {string} userMessage
 * @returns {boolean}
 */
function isGenericFollowUp(userMessage) {
    const message = userMessage
        .toLowerCase()
        .replace(/[?!.,]/g, "")
        .trim();

    return GENERIC_FOLLOW_UP_PROMPTS.some(pattern => pattern.test(message));
}

const TOPIC_BY_RESPONSE_KEY = {
    "who are you": "Mikhail Gorbachev",
    "tell me about your family": "your family",
    "who was your wife": "Raisa Gorbacheva",
    "do you have children": "your daughter",
    "what did you study": "your studies",
    "what happened at reykjavik": "the Reykjavik summit",
    "what was the inf treaty": "the INF Treaty",
    "who was ronald reagan": "Ronald Reagan",
    "what did you think of the berlin wall": "the Berlin Wall",
    "what happened in afghanistan": "Afghanistan"
};

const TOPIC_BY_INTENT = {
    identity: "Mikhail Gorbachev",
    family_background: "your family",
    personal_life: "your family",
    early_life: "your early life",
    personality: "your personality",
    political_career: "your political career",
    leadership: "your leadership",
    glasnost: "glasnost",
    perestroika: "perestroika",
    chernobyl: "Chernobyl",
    cold_war: "the Cold War",
    cold_war_diplomacy: "the Reykjavik summit",
    eastern_europe: "the Berlin Wall",
    foreign_policy: "Afghanistan",
    soviet_economy: "the Soviet economy",
    soviet_society: "life in the Soviet Union",
    soviet_union_dissolution: "the Soviet Union",
    domestic_politics: "the August coup",
    public_opinion: "your public image",
    achievements: "the Nobel Peace Prize",
    legacy: "your legacy",
    philosophy: "your beliefs",
    humour: "humour",
    everyday_life: "your everyday life",
    hypothetical: "that possibility",
    greeting: "our conversation",
    gratitude: "our conversation",
    opinion: "that question",
    assistance: "our conversation",
    farewell: "our conversation",
    insult: "that criticism"
};

const FOLLOW_UP_RESPONSE_KEYS = {
    glasnost: {
        why: "why did you introduce glasnost",
        how: "what were the benefits of glasnost",
        tellMore: "tell me more about glasnost"
    },
    perestroika: {
        why: "why did you introduce perestroika",
        how: "what did perestroika change",
        tellMore: "tell me more about perestroika"
    },
    chernobyl: {
        why: "why was chernobyl important",
        how: "how did you respond to chernobyl",
        tellMore: "tell me more about chernobyl"
    },
    cold_war_diplomacy: {
        why: "why did the reykjavik summit fail",
        tellMore: "tell me more about the reykjavik summit"
    },
    eastern_europe: {
        why: "why did the berlin wall fall",
        tellMore: "tell me more about the berlin wall"
    },
    foreign_policy: {
        why: "why did you withdraw from afghanistan",
        tellMore: "tell me more about afghanistan"
    },
    soviet_union_dissolution: {
        why: "why did the soviet union collapse",
        tellMore: "tell me more about the soviet union"
    }
};

/**
 * Return the saved conversation context or a complete empty context.
 * @param {object|null|undefined} context
 * @returns {object}
 */
function getContext(context) {
    return {
        currentTopic: null,
        currentIntent: null,
        previousQuestion: null,
        previousResponseKey: null,
        previousResponse: null,
        pendingSuggestion: null,
        lastSuggestedResponseKey: null,
        completedTopicResponses: [],
        lastUpdated: null,
        ...(context && typeof context === "object" ? context : {})
    };
}
/**
 * Identify whether a message continues the previous exchange rather than starting a topic.
 * @param {string} userMessage
 * @param {object|null} context
 * @returns {Object} Follow-up details for the current exchange.
 */
function detectFollowUp(userMessage, context) {
    const previousContext = getContext(context);
    const message = userMessage
        .toLowerCase()
        .replace(/[?!.,]/g, "")
        .trim();

    if (!previousContext.previousQuestion) {
        return { isFollowUp: false, type: "new_question" };
    }

    if (NEW_TOPIC_PATTERNS.some(pattern => pattern.test(message))) {
        return { isFollowUp: false, type: "new_question" };
    }

    const isShortFollowUp = FOLLOW_UP_PATTERNS.some(
        pattern => pattern.test(message)
    );
    const containsReference =
        /^(what|why|how|when|where|who)\s+(about|happened to|did it|was it|were they)\b/.test(message) ||
        /^(it|that|this|they|he|she|those|these)\b/.test(message) ||
        /^(is|was|are|were)\s+(it|that|this|they|he|she|those|these)\b/.test(message);
    return {
        isFollowUp: isShortFollowUp || containsReference,
        type: isShortFollowUp
            ? "short_follow_up"
            : containsReference
                ? "contextual_reference"
                : "new_question",
        previousTopic: previousContext.currentTopic,
        previousIntent: previousContext.currentIntent,
        previousResponseKey: previousContext.previousResponseKey,
        previousResponse: previousContext.previousResponse
    };
}

/**
 * Resolve the most useful display topic from the current response key or intent.
 * @param {object|null} context
 * @returns {string|null}
 */
function getContextTopic(context) {
    const previousContext = getContext(context);
    const responseKey = previousContext.previousResponseKey;
    const intent = previousContext.currentIntent || classifyIntent(responseKey);

    return TOPIC_BY_RESPONSE_KEY[responseKey] ||
        TOPIC_BY_INTENT[intent] ||
        previousContext.currentTopic ||
        responseKey;
}

/**
 * Find the curated answer for a follow-up kind, falling back to the current answer.
 * @param {object|null} context
 * @param {"why"|"how"|"tellMore"} kind
 * @returns {string|null}
 */
function getFollowUpResponse(context, kind) {
    const previousContext = getContext(context);
    const intent = previousContext.currentIntent ||
        classifyIntent(previousContext.previousResponseKey);

    return FOLLOW_UP_RESPONSE_KEYS[intent]?.[kind] ||
        previousContext.previousResponseKey;
}

/**
 * Resolve short questions and pronouns against the previous answer's topic.
 * When a specific follow-up answer is unavailable, retain the previous response key
 * rather than letting an in-context question fall through to an unrelated default.
 * @param {string} userMessage
 * @param {object|null} context
 * @returns {string}
 */
function resolveReference(userMessage, context) {
    const previousContext = getContext(context);
    if (!previousContext.previousResponseKey) {
        return userMessage;
    }

    const message = userMessage
        .toLowerCase()
        .replace(/[?!.,]/g, "")
        .trim();

    if (/^(why|why is that|why is that important|how so)$/.test(message)) {
        return getFollowUpResponse(context, "why") || userMessage;
    }
    if (/^(how|can you explain|could you explain)$/.test(message)) {
        return getFollowUpResponse(context, "how") || userMessage;
    }
    if (/^(tell me more|explain more|go on)$/.test(message)) {
        return getFollowUpResponse(context, "tellMore") || userMessage;
    }
    if (/^(okay|ok|alright|all right|sure|yes|yeah|yep|absolutely|continue)$/.test(message)) {
        return previousContext.previousResponseKey;
    }
    if (/^(and|is that all|is that everything|anything else|what else)$/.test(message)) {
        return previousContext.previousResponseKey;
    }
    if (/^what do you mean$/.test(message)) {
        return previousContext.previousResponseKey;
    }
    if (/^(when|where|who|what|what happened next|and then what)$/.test(message)) {
        return previousContext.previousResponseKey;
    }

    const topic = getContextTopic(context);
    if (!topic) {
        return previousContext.previousResponseKey || userMessage;
    }

    const possessiveTopic = topic.replace(/^the /, "");
    let resolved = message
        .replace(/\bits\s+([a-z]+)/g, `the $1 of ${topic}`)
        .replace(/\bits\b/g, `${possessiveTopic}'s`)
        .replace(/\b(it|that|this)\b/g, topic);

    if (/^why did you (do|start|change) /.test(resolved)) {
        return getFollowUpResponse(context, "why");
    }

    return resolved;
}

/**
 * Store the latest successful question and answer for subsequent follow-ups.
 * @param {object|null} context
 * @param {string} userMessage
 * @param {string} responseKey
 * @param {string} classifiedIntent
 * @param {string|null} [responseText=null]
 * @returns {object}
 */
function updateContext(
    context,
    userMessage,
    responseKey,
    classifiedIntent,
    responseText = null
) {
    const previousContext = getContext(context);

    if (responseKey === "default") {
        return previousContext;
    }

    return {
        ...previousContext,
        currentTopic: TOPIC_BY_RESPONSE_KEY[responseKey] ||
            TOPIC_BY_INTENT[classifiedIntent] ||
            responseKey,
        currentIntent: classifiedIntent,
        previousQuestion: userMessage,
        previousResponseKey: responseKey,
        previousResponse: responseText,
        pendingSuggestion: null,
        lastUpdated: new Date()
    };
}

/**
 * Create an empty context for a new conversation.
 * @returns {object}
 */
function resetContext() {
    return getContext(null);
}

module.exports = {
    getContext,
    detectFollowUp,
    isGenericFollowUp,
    resolveReference,
    updateContext,
    resetContext
};
