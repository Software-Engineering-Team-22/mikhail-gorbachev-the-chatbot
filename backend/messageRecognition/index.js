const { classifyIntent } = require("../intentClassification");
const { detectFollowUp, resolveReference } = require("../contextManagement");
const {
    MIN_TFIDF_SCORE,
    MIN_MATCH_MARGIN
} = require("./config");
const {
    normaliseText,
    levenshteinDistance,
    levenshteinSimilarity,
    jaroWinkler
} = require("./textProcessing");
const { normalisedKeyMap, responseKeys } = require("./phraseCatalog");
const { suggestCorrection, correctTypos } = require("./typoCorrection");
const {
    createTfIdfVector,
    cosineSimilarity,
    rankMatches
} = require("./tfidf");

/**
 * Select the best response key for a message, using context for follow-up questions.
 * Weak or ambiguous matches resolve to the default response.
 * @param {string} userMessage
 * @param {object|null} [context=null] Previous conversation context.
 * @returns {{
 *   intent: string,
 *   responseKey: string,
 *   classifiedIntent: string,
 *   confidence: number,
 *   matchedPhrase: string|null,
 *   isFollowUp: boolean,
 *   followUpType: string,
 *   correctedMessage?: string,
 *   corrections?: Array<{original: string, corrected: string}>
 * }}
 */
function findBestMatch(userMessage, context = null) {
    if (typeof userMessage !== "string") {
        userMessage = "";
    }
    
    const followUp = detectFollowUp(userMessage, context);
    const resolvedMessage = followUp.isFollowUp
        ? resolveReference(userMessage, context)
        : userMessage;
    const input = normaliseText(resolvedMessage);
    /**
     * Attach the detected follow-up type to a recognition result.
     * @param {object} match
     * @returns {object}
     */
    const withFollowUpMetadata = match => ({
        ...match,
        isFollowUp: followUp.isFollowUp,
        followUpType: followUp.type
    });
    /**
     * Reuse the current response when a short follow-up has no independent match.
     * @returns {object|null}
     */
    const useContextFallback = () => {
        const responseKey = context?.previousResponseKey;
        if (!followUp.isFollowUp || !responseKeys.has(responseKey)) {
            return null;
        }

        return withFollowUpMetadata({
            intent: responseKey,
            responseKey,
            classifiedIntent: classifyIntent(responseKey),
            confidence: 0,
            matchedPhrase: null,
            correctedMessage: input,
            corrections: []
        });
    };

    if (!input) {
        return withFollowUpMetadata({
            intent: "default",
            responseKey: "default",
            classifiedIntent: "unknown",
            confidence: 0,
            matchedPhrase: null
        });
    }

    if (normalisedKeyMap.has(input)) {
        const originalKey = normalisedKeyMap.get(input);

        return withFollowUpMetadata({
            intent: originalKey,
            responseKey: originalKey,
            classifiedIntent: classifyIntent(originalKey),
            confidence: 1,
            matchedPhrase: input,
            correctedMessage: input,
            corrections: []
        });
    }

    const typoResult = correctTypos(input);
    const originalMatches = rankMatches(input);
    const correctedMatches = typoResult.correctedMessage !== input
        ? rankMatches(typoResult.correctedMessage)
        : originalMatches;
    const originalBest = originalMatches[0];
    const correctedBest = correctedMatches[0];
    const useCorrected = correctedBest &&
        originalBest &&
        correctedBest.score > originalBest.score;
    const selectedMatches = useCorrected ? correctedMatches : originalMatches;
    const bestMatch = selectedMatches[0];
    const secondBest = selectedMatches[1];
    /**
     * Suggest the runner-up when the top match is weak or too close to distinguish.
     * @returns {object|null}
     */
    const createSuggestionFallback = () => {
    if (!secondBest || secondBest.score < MIN_TFIDF_SCORE) {
        return null;
    }

    return withFollowUpMetadata({
        intent: "default",
        responseKey: "default",
        classifiedIntent: "unknown",
        confidence: bestMatch?.score || 0,
        matchedPhrase: null,
        suggestedResponseKey: secondBest.intent,
        suggestedIntent: classifyIntent(secondBest.intent),
        needsClarification: true,
        correctedMessage: useCorrected
            ? typoResult.correctedMessage
            : input,
        corrections: useCorrected ? typoResult.corrections : []
    });
};
    if (!bestMatch || bestMatch.score < MIN_TFIDF_SCORE) {
        
        const contextMatch = useContextFallback();
        if (contextMatch) return contextMatch;

        const suggestion = createSuggestionFallback();
        if (suggestion) return suggestion;
        return withFollowUpMetadata({
            intent: "default",
            responseKey: "default",
            classifiedIntent: "unknown",
            confidence: bestMatch ? bestMatch.score : 0,
            matchedPhrase: null,
            correctedMessage: useCorrected
                ? typoResult.correctedMessage
                : input,
            corrections: useCorrected ? typoResult.corrections : []
        });
    }
    
    if (
        secondBest &&
        bestMatch.score - secondBest.score < MIN_MATCH_MARGIN
    ) {
        const contextMatch = useContextFallback();
        if (contextMatch) return contextMatch;

        const suggestion = createSuggestionFallback();
        if (suggestion) return suggestion;
        return withFollowUpMetadata({
            intent: "default",
            responseKey: "default",
            classifiedIntent: "unknown",
            confidence: bestMatch.score,
            matchedPhrase: null,
            correctedMessage: useCorrected
                ? typoResult.correctedMessage
                : input,
            corrections: useCorrected ? typoResult.corrections : []
        });
    }

    return withFollowUpMetadata({
        intent: bestMatch.intent,
        responseKey: bestMatch.intent,
        classifiedIntent: classifyIntent(bestMatch.intent),
        confidence: bestMatch.score,
        matchedPhrase: bestMatch.matchedPhrase,
        correctedMessage: useCorrected
            ? typoResult.correctedMessage
            : input,
        corrections: useCorrected ? typoResult.corrections : []
    });
}

module.exports = {
    normaliseText,
    levenshteinDistance,
    levenshteinSimilarity,
    jaroWinkler,
    suggestCorrection,
    correctTypos,
    createTfIdfVector,
    cosineSimilarity,
    findBestMatch
};
