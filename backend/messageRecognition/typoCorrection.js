/**
 * @module backend/messageRecognition/typoCorrection
 * @description Suggests and applies unambiguous typo corrections.
 */
const {
    MIN_CORRECTION_SCORE,
    MIN_CORRECTION_MARGIN
} = require("./config");
const { vocabulary } = require("./phraseCatalog");
const {
    tokenise,
    levenshteinDistance,
    levenshteinSimilarity
} = require("./textProcessing");

/**
 * Replace a likely misspelling only when its closest known term is unambiguous.
 * @param {string} word
 * @returns {string}
 */
function suggestCorrection(word) {
    if (typeof word !== "string" || word.length < 4 || vocabulary.has(word)) {
        return word;
    }

    const maxDistance = word.length <= 5 ? 1 : 2;
    const candidates = [];

    for (const knownWord of vocabulary) {
        if (Math.abs(word.length - knownWord.length) > maxDistance) {
            continue;
        }

        const distance = levenshteinDistance(word, knownWord);
        if (distance > 0 && distance <= maxDistance) {
            candidates.push({
                word: knownWord,
                score: levenshteinSimilarity(word, knownWord)
            });
        }
    }

    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length === 0) {
        return word;
    }

    const best = candidates[0];
    const secondBest = candidates[1];

    if (best.score < MIN_CORRECTION_SCORE) {
        return word;
    }

    if (
        secondBest &&
        best.score - secondBest.score < MIN_CORRECTION_MARGIN
    ) {
        return word;
    }

    return best.word;
}

/**
 * Correct eligible misspellings in a message and report each replacement.
 * @param {string} text
 * @returns {Object} Corrected text and applied correction details.
 */
function correctTypos(text) {
    if (typeof text !== "string") {
        return {
            correctedMessage: "",
            corrections: []
        };
    }

    const words = tokenise(text);
    const corrections = [];
    const correctedWords = words.map(word => {
        const corrected = suggestCorrection(word);

        if (corrected !== word) {
            corrections.push({ original: word, corrected });
        }

        return corrected;
    });

    return {
        correctedMessage: correctedWords.join(" "),
        corrections
    };
}

module.exports = {
    suggestCorrection,
    correctTypos
};
