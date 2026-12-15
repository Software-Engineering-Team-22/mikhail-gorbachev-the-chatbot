/**
 * @module backend/test/messageRecognition.test
 * @description Tests message normalization, matching, and follow-up behavior.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
    correctTypos,
    findBestMatch,
    normaliseText
} = require("../messageRecognition");
const { INTENT_MAP } = require("../intentClassification");
const { normalisedKeyMap } = require("../messageRecognition/phraseCatalog");
const responses = require("../responses.json");

/** Check that normalization removes punctuation and collapses whitespace. */
test("normalises punctuation and repeated whitespace", () => {
    assert.equal(normaliseText("  What is   Glasnost? "), "what is glasnost");
});

/** Check canonical phrases and configured aliases resolve to the same response. */
test("matches canonical phrases and configured aliases", () => {
    assert.equal(
        findBestMatch("what is glasnost").responseKey,
        "what is glasnost"
    );
    assert.equal(
        findBestMatch("explain glasnost").responseKey,
        "what is glasnost"
    );
});

/** Check a clear misspelling is corrected before matching. */
test("corrects a clear typo and matches the corrected phrase", () => {
    assert.deepEqual(correctTypos("glasnos"), {
        correctedMessage: "glasnost",
        corrections: [{ original: "glasnos", corrected: "glasnost" }]
    });
    assert.equal(
        findBestMatch("what is glasnostt").responseKey,
        "what is glasnost"
    );
});

/** Check a short follow-up uses the prior response to determine its topic. */
test("uses prior response context to resolve a short follow-up", () => {
    const context = {
        previousQuestion: "what is glasnost",
        previousResponseKey: "what is glasnost"
    };

    const match = findBestMatch("why?", context);
    assert.equal(match.responseKey, "why did you introduce glasnost");
    assert.equal(match.isFollowUp, true);
    assert.equal(match.followUpType, "short_follow_up");
});

/** Check pronouns in a follow-up are resolved against the preceding topic. */
test("resolves pronouns to the previous topic and its follow-up answer", () => {
    const perestroikaContext = {
        previousQuestion: "what is perestroika",
        previousResponseKey: "what is perestroika"
    };
    const chernobylContext = {
        previousQuestion: "what happened at chernobyl",
        previousResponseKey: "what happened at chernobyl"
    };

    assert.equal(
        findBestMatch("Was it successful?", perestroikaContext).responseKey,
        "what is perestroika"
    );
    assert.equal(
        findBestMatch("Why is that important?", chernobylContext).responseKey,
        "why was chernobyl important"
    );
});

/** Check all curated intent phrases map to response keys with authored replies. */
test("routes every curated intent phrase to an existing response", () => {
    for (const [phrase, intent] of Object.entries(INTENT_MAP)) {
        const key = normalisedKeyMap.get(normaliseText(phrase));
        assert.ok(key, `Missing phrase mapping for "${phrase}" (${intent})`);
        assert.ok(responses[key], `Missing response for "${phrase}" -> "${key}"`);
    }
});

/** Check key family and historical aliases map to their intended responses. */
test("routes childhood questions to the family response, not birthplace", () => {
    assert.equal(
        normalisedKeyMap.get(normaliseText("where did you grow up")),
        "tell me about your family"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("could the soviet union have survived")),
        "what if the soviet union had survived"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("how did your family handle your political career")),
        "what was your family life like"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("was it difficult balancing family and politics")),
        "what was your family life like"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("what year were you born")),
        "when were you born"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("when did you become general secretary")),
        "when did you become leader"
    );
    assert.equal(
        normalisedKeyMap.get(normaliseText("what was your relationship with reagan")),
        "who was ronald reagan"
    );
    assert.equal(
        findBestMatch("did you have children").responseKey,
        "do you have children"
    );
    assert.equal(
        findBestMatch("what did the inf treaty achieve").responseKey,
        "what was the inf treaty"
    );
});

/** Check several newer response categories are recognized correctly. */
test("supports additional answer categories", () => {
    assert.equal(findBestMatch("were you a good leader").responseKey, "what was your leadership style");
    assert.equal(findBestMatch("what happened during the august coup").responseKey, "what happened during the august coup");
    assert.equal(findBestMatch("thank you").responseKey, "thank you");
});

/** Check every response image points to an existing backend asset with alt text. */
test("responses with pictures reference files stored by the backend", () => {
    const pictureResponses = Object.entries(responses)
        .flatMap(([responseKey, variants]) =>
            variants
                .filter((response) => response.image)
                .map((response) => ({ responseKey, response })));

    assert.ok(pictureResponses.length > 0);
    for (const { responseKey, response } of pictureResponses) {
        const imageFilename = response.image.match(
            /^\/pictures\/([A-Za-z0-9_-]+\.(?:png|jpe?g|gif|webp|avif))$/i
        )?.[1];
        assert.ok(imageFilename, `Invalid picture URL for "${responseKey}": ${response.image}`);
        assert.ok(
            fs.existsSync(path.join(__dirname, "../pictures", imageFilename)),
            `Missing image for "${responseKey}": ${response.image}`
        );
        assert.ok(response.imageAlt, `Missing image description for "${responseKey}"`);
    }
});

/** Check the two slogan easter eggs retain their intended replies and pictures. */
test("matches the two picture easter eggs to their responses", () => {
    const easterEggs = [
        {
            phrase: "war never changes",
            reply: "Indeed. Which is precisely why diplomacy matters.",
            image: "/pictures/fallout.jpg"
        },
        {
            phrase: "workers of the world unite",
            reply: "A familiar slogan! Although I always believed reform required more than slogans.",
            image: "/pictures/propaganda.jpg"
        }
    ];

    for (const easterEgg of easterEggs) {
        const responseKey = findBestMatch(easterEgg.phrase).responseKey;
        const response = responses[responseKey][0];

        assert.equal(responseKey, easterEgg.phrase);
        assert.equal(response.reply, easterEgg.reply);
        assert.equal(response.image, easterEgg.image);
    }
});

/** Check an unrelated message falls back instead of matching a topic. */
test("falls back for a message with no meaningful phrase match", () => {
    assert.equal(
        findBestMatch("xylophone meteorology").responseKey,
        "default"
    );
});
