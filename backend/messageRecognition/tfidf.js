/**
 * @module backend/messageRecognition/tfidf
 * @description TF-IDF vector construction and cosine-similarity ranking.
 */
const { phraseEntries } = require("./phraseCatalog");
const { tokenise } = require("./textProcessing");

const documents = phraseEntries.map(entry => ({
    key: entry.original,
    normalised: entry.normalised,
    tokens: tokenise(entry.normalised)
}));
const documentCount = documents.length;
const documentFrequency = new Map();

for (const document of documents) {
    for (const term of new Set(document.tokens)) {
        documentFrequency.set(
            term,
            (documentFrequency.get(term) || 0) + 1
        );
    }
}

const idf = new Map();

for (const [term, frequency] of documentFrequency) {
    idf.set(
        term,
        Math.log((documentCount + 1) / (frequency + 1)) + 1
    );
}

/**
 * Build a TF-IDF vector using the phrase catalog's inverse document frequencies.
 * @param {string[]} tokens
 * @returns {Map<string, number>}
 */
function createTfIdfVector(tokens) {
    if (!Array.isArray(tokens)) {
        return new Map();
    }

    const frequencies = new Map();

    for (const token of tokens) {
        frequencies.set(token, (frequencies.get(token) || 0) + 1);
    }

    const vector = new Map();
    const totalTerms = tokens.length || 1;

    for (const [term, frequency] of frequencies) {
        if (!idf.has(term)) continue;
        vector.set(term, (frequency / totalTerms) * idf.get(term));
    }

    return vector;
}

/**
 * Calculate cosine similarity between two TF-IDF vectors.
 * @param {Map<string, number>} vector1
 * @param {Map<string, number>} vector2
 * @returns {number}
 */
function cosineSimilarityVectors(vector1, vector2) {
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (const value of vector1.values()) {
        magnitude1 += value * value;
    }
    for (const value of vector2.values()) {
        magnitude2 += value * value;
    }
    for (const [term, value] of vector1) {
        dotProduct += value * (vector2.get(term) || 0);
    }

    if (magnitude1 === 0 || magnitude2 === 0) {
        return 0;
    }

    return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
}

/**
 * Compare two strings using the recognition model's TF-IDF vectors.
 * @param {string} str1
 * @param {string} str2
 * @returns {number}
 */
function cosineSimilarity(str1, str2) {
    return cosineSimilarityVectors(
        createTfIdfVector(tokenise(str1)),
        createTfIdfVector(tokenise(str2))
    );
}

const responseVectors = documents.map(document => ({
    key: document.key,
    normalised: document.normalised,
    vector: createTfIdfVector(document.tokens)
}));

/**
 * Score phrase catalog entries and keep the strongest alias for each response.
 * @param {string} message
 * @returns {Array<Object>} Ranked response matches.
 */
function rankMatches(message) {
    if (typeof message !== "string" || !message.trim()) {
        return [];
    }

    const queryVector = createTfIdfVector(tokenise(message));
    const bestScores = new Map();

    for (const response of responseVectors) {
        const score = cosineSimilarityVectors(queryVector, response.vector);
        const existing = bestScores.get(response.key);

        if (!existing || score > existing.score) {
            bestScores.set(response.key, {
                intent: response.key,
                matchedPhrase: response.normalised,
                score
            });
        }
    }

    return [...bestScores.values()].sort((a, b) => b.score - a.score);
}

module.exports = {
    createTfIdfVector,
    cosineSimilarity,
    rankMatches
};
