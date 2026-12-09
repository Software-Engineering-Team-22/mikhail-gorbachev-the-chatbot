const responses = require("../responses.json");
const { INTENT_MAP, classifyIntent } = require("../intentClassification");
const {
    EXTRA_VOCABULARY,
    QUESTION_RESPONSE_KEYS,
    INTENT_RESPONSE_KEYS
} = require("./config");
const PHRASE_ALIASES = require("./phraseAliases");
const { normaliseText, tokenise } = require("./textProcessing");

const responseEntries = Object.keys(responses)
    .filter(key => key !== "default")
    .map(key => ({
        original: key,
        normalised: normaliseText(key)
    }))
    .filter(entry => entry.normalised);

const responseKeys = new Set(responseEntries.map(entry => entry.original));
const canonicalKeyMap = new Map(
    responseEntries.map(entry => [entry.normalised, entry.original])
);
const aliasKeyMap = new Map();

function getIntent(phrase) {
    return classifyIntent(normaliseText(phrase));
}

function getExpectedResponseKey(phrase) {
    return QUESTION_RESPONSE_KEYS[normaliseText(phrase)] ||
        INTENT_RESPONSE_KEYS[getIntent(phrase)];
}

function addAlias(phrase, requestedResponseKey) {
    const normalised = normaliseText(phrase);

    if (!normalised || canonicalKeyMap.has(normalised)) {
        return;
    }

    const intentResponseKey = getExpectedResponseKey(phrase);
    let responseKey = requestedResponseKey;

    if (!responseKeys.has(responseKey)) {
        console.warn(`Alias target does not exist: ${responseKey}`);
        return;
    }
    const existingKey = aliasKeyMap.get(normalised);
    if (existingKey) {
        if (existingKey !== responseKey) {
            console.warn(
                `Alias "${phrase}" has conflicting targets "${existingKey}" and "${responseKey}".`
            );
        }
        return;
    }

    aliasKeyMap.set(normalised, responseKey);
}

for (const [responseKey, aliases] of Object.entries(PHRASE_ALIASES)) {
    for (const alias of aliases) {
        addAlias(alias, responseKey);
    }
}

// Route every curated intent question to an answer that actually exists.
for (const [phrase, intent] of Object.entries(INTENT_MAP)) {
    const normalised = normaliseText(phrase);

    if (canonicalKeyMap.has(normalised) || aliasKeyMap.has(normalised)) {
        continue;
    }

    const responseKey = QUESTION_RESPONSE_KEYS[normaliseText(phrase)] ||
        INTENT_RESPONSE_KEYS[intent];

    if (responseKey) {
        addAlias(phrase, responseKey);
    }
}

const phraseEntries = [
    ...responseEntries,
    ...[...aliasKeyMap].map(([normalised, original]) => ({
        original,
        normalised
    }))
];

const normalisedKeyMap = new Map([
    ...canonicalKeyMap,
    ...aliasKeyMap
]);

const vocabulary = new Set([
    ...phraseEntries.flatMap(entry => tokenise(entry.normalised)),
    ...EXTRA_VOCABULARY.flatMap(word => tokenise(word))
]);

module.exports = {
    phraseEntries,
    normalisedKeyMap,
    responseKeys,
    vocabulary
};
