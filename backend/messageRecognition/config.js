/**
 * @module backend/messageRecognition/config
 * @description Recognition thresholds and message-to-response mappings.
 */
module.exports = {
    // Curated exact phrases bypass these conservative fuzzy-match thresholds.
    MIN_TFIDF_SCORE: 0.30,
    MIN_CORRECTION_SCORE: 0.80,
    MIN_CORRECTION_MARGIN: 0.08,
    MIN_MATCH_MARGIN: 0.08,
    EXTRA_VOCABULARY: [],
    QUESTION_RESPONSE_KEYS: {
        "did you have children": "do you have children",
        "how many children did you have": "do you have children",
        "what was your daughter's name": "do you have children",
        "what was your family life like": "what was your family life like",
        "did you have grandchildren": "did you have grandchildren",
        "what did the inf treaty achieve": "what was the inf treaty"
    },
    INTENT_RESPONSE_KEYS: {
        identity: "who are you",
        family_background: "tell me about your family",
        personal_life: "who was your wife",
        early_life: "what did you study",
        personality: "describe yourself",
        political_career: "how did you enter politics",
        leadership: "what was your leadership style",
        glasnost: "what is glasnost",
        perestroika: "what is perestroika",
        chernobyl: "what happened at chernobyl",
        cold_war: "what was the cold war",
        cold_war_diplomacy: "what happened at reykjavik",
        eastern_europe: "what did you think of the berlin wall",
        foreign_policy: "what happened in afghanistan",
        soviet_economy: "what was the soviet economy like",
        soviet_society: "what was everyday life like in the soviet union",
        soviet_union_dissolution: "when did the soviet union collapse",
        domestic_politics: "what happened during the august coup",
        public_opinion: "how do russians remember you",
        achievements: "did you win a nobel prize",
        legacy: "what is your legacy",
        philosophy: "what have you learned from history",
        humour: "tell me a joke",
        everyday_life: "what did you do in your free time",
        hypothetical: "what if the soviet union had survived",
        greeting: "hello",
        gratitude: "thank you",
        opinion: "what do you think",
        assistance: "help",
        farewell: "bye",
        insult: "insult",
        playful_conversation: "guess what i am thinking about",
        personal_preferences: "do you like coffee",
        pets_and_animals: "did you have a dog",
        social_interaction: "do you like me",
        personal_reflection: "what makes you happy"
    }
};
