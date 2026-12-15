/**
 * @module backend/messageRecognition/textProcessing
 * @description Text normalization and fuzzy string matching utilities.
 */

/**
 * Normalize text so phrase matching ignores punctuation and repeated spaces.
 * @param {string} text
 * @returns {string}
 */
function normaliseText(text) {
    if (typeof text !== "string") {
        return "";
    }

    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Normalize a phrase and split it into tokens.
 * @param {string} text
 * @returns {string[]}
 */
function tokenise(text) {
    const normalised = normaliseText(text);
    return normalised ? normalised.split(" ") : [];
}

/**
 * Calculate the minimum single-character edits needed to transform one string into another.
 * @param {string} str1
 * @param {string} str2
 * @returns {number}
 */
function levenshteinDistance(str1, str2) {
    const matrix = [];

    for (let i = 0; i <= str1.length; i++) {
        matrix[i] = [i];
    }

    for (let j = 0; j <= str2.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= str1.length; i++) {
        for (let j = 1; j <= str2.length; j++) {
            const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }

    return matrix[str1.length][str2.length];
}

/**
 * Convert Levenshtein distance into a similarity score from zero to one.
 * @param {string} str1
 * @param {string} str2
 * @returns {number}
 */
function levenshteinSimilarity(str1, str2) {
    const distance = levenshteinDistance(str1, str2);
    const maxLength = Math.max(str1.length, str2.length);

    return maxLength === 0 ? 1 : 1 - distance / maxLength;
}

/**
 * Compare strings using the Jaro-Winkler similarity metric.
 * @param {string} str1
 * @param {string} str2
 * @returns {number}
 */
function jaroWinkler(str1, str2) {
    if (str1 === str2) return 1;
    if (!str1.length || !str2.length) return 0;

    const matchDistance = Math.max(
        Math.floor(Math.max(str1.length, str2.length) / 2) - 1,
        0
    );
    const matches1 = new Array(str1.length).fill(false);
    const matches2 = new Array(str2.length).fill(false);
    let matches = 0;
    let transpositions = 0;

    for (let i = 0; i < str1.length; i++) {
        const start = Math.max(0, i - matchDistance);
        const end = Math.min(i + matchDistance + 1, str2.length);

        for (let j = start; j < end; j++) {
            if (matches2[j] || str1[i] !== str2[j]) continue;
            matches1[i] = true;
            matches2[j] = true;
            matches++;
            break;
        }
    }

    if (matches === 0) return 0;

    let k = 0;

    for (let i = 0; i < str1.length; i++) {
        if (!matches1[i]) continue;
        while (!matches2[k]) k++;
        if (str1[i] !== str2[k]) transpositions++;
        k++;
    }

    transpositions /= 2;

    const jaro = (
        matches / str1.length +
        matches / str2.length +
        (matches - transpositions) / matches
    ) / 3;
    let prefix = 0;

    while (
        prefix < Math.min(4, str1.length, str2.length) &&
        str1[prefix] === str2[prefix]
    ) {
        prefix++;
    }

    return jaro + prefix * 0.1 * (1 - jaro);
}

module.exports = {
    normaliseText,
    tokenise,
    levenshteinDistance,
    levenshteinSimilarity,
    jaroWinkler
};
