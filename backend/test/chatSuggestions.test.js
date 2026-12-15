/**
 * @module backend/test/chatSuggestions.test
 * @description Tests chat route topic suggestions and response behavior.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const createChatRouter = require("../src/routes/chat");
const responses = require("../responses.json");

/**
 * Verify that an ambiguous request returns a clarification with a quoted topic.
 * @param {import("node:test").TestContext} t
 */
test("chat clarification replies quote their suggested topic", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "glasnost perestroika",
            conversationId: "guest"
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.responseKey, "default");
    assert.equal(typeof result.suggestedResponseKey, "string");
    assert.ok(result.suggestedResponseKey.length > 0);
    assert.match(result.reply, /about "[^"]+"\?$/);
});

/**
 * Check that unrelated fallback messages rotate through random topic offers.
 * @param {import("node:test").TestContext} t
 */
test("fallback replies randomly offer different topics", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const getFallback = async (randomValue, context = null) => {
        const originalRandom = Math.random;
        Math.random = () => randomValue;
        try {
            const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: "xylophone meteorology",
                    conversationId: "guest",
                    context
                })
            });
            const result = await response.json();
            assert.equal(response.status, 200);
            return result;
        } finally {
            Math.random = originalRandom;
        }
    };

    const first = await getFallback(0);
    const last = await getFallback(0.99);
    const next = await getFallback(0, first.context);

    assert.equal(first.suggestedResponseKey, responses.default[0].suggestion);
    assert.equal(last.suggestedResponseKey, responses.default.at(-1).suggestion);
    assert.notEqual(first.suggestedResponseKey, last.suggestedResponseKey);
    assert.notEqual(next.suggestedResponseKey, first.suggestedResponseKey);
});

/**
 * Verify that chat replies expose image paths served by the backend.
 * @param {import("node:test").TestContext} t
 */
test("chat replies reference pictures at the backend pictures URL", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "what is glasnost",
            conversationId: "guest"
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.imageUrl, "/pictures/glasnost-poster.jpg");
});

/**
 * Ensure recognized slogan easter eggs bypass historical-topic exhaustion.
 * @param {import("node:test").TestContext} t
 */
test("easter egg replies are never replaced by the exhausted-topic reply", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    for (const [message, imageUrl] of [
        ["war never changes", "/pictures/fallout.jpg"],
        ["workers of the world unite", "/pictures/propaganda.jpg"]
    ]) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                conversationId: "guest",
                context: { completedTopicResponses: [message] }
            })
        });
        const result = await response.json();

        assert.equal(response.status, 200);
        assert.equal(result.responseKey, message);
        assert.equal(result.imageUrl, imageUrl);
        assert.equal(/off the top of my head/i.test(result.reply), false);
    }
});

/**
 * Check exhausted historical topics randomly offer a different, available topic.
 * @param {import("node:test").TestContext} t
 */
test("exhausted topics randomly suggest a different historical subject", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const exhaustGlasnost = async (randomValue) => {
        let context = null;
        let result;
        const messages = [
            "what is glasnost",
            "tell me more about glasnost",
            "tell me more about glasnost",
            "tell me more about glasnost"
        ];

        for (const message of messages) {
            const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message,
                    conversationId: "guest",
                    context
                })
            });
            result = await response.json();
            assert.equal(response.status, 200);
            context = result.context;
        }

        const originalRandom = Math.random;
        Math.random = () => randomValue;
        try {
            const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: "tell me more about glasnost",
                    conversationId: "guest",
                    context
                })
            });
            result = await response.json();
            assert.equal(response.status, 200);
            return result;
        } finally {
            Math.random = originalRandom;
        }
    };

    const first = await exhaustGlasnost(0);
    const last = await exhaustGlasnost(0.99);

    assert.equal(first.suggestedResponseKey, responses.default[0].suggestion);
    assert.equal(last.suggestedResponseKey, responses.default.at(-1).suggestion);
    assert.notEqual(first.suggestedResponseKey, "what is glasnost");
    assert.notEqual(first.suggestedResponseKey, last.suggestedResponseKey);

    const originalRandom = Math.random;
    Math.random = () => 0;
    try {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: "tell me more about glasnost",
                conversationId: "guest",
                context: first.context
            })
        });
        const next = await response.json();

        assert.equal(response.status, 200);
        assert.notEqual(next.suggestedResponseKey, first.suggestedResponseKey);
    } finally {
        Math.random = originalRandom;
    }
});

/**
 * Ensure accepting a suggested historical topic restarts it if it was already exhausted.
 * @param {import("node:test").TestContext} t
 */
test("accepting a topic suggestion works even if its progress was exhausted", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "sure",
            conversationId: "guest",
            context: {
                pendingSuggestion: "tell me about your family",
                completedTopicResponses: ["tell me about your family"]
            }
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.responseKey, "tell me about your family");
    assert.equal(/off the top of my head/i.test(result.reply), false);
});

/**
 * Check every generic follow-up cue returns exhaustion only after the topic is complete.
 * @param {import("node:test").TestContext} t
 */
test("generic follow-up cues continue the current topic instead of switching topics", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const context = {
        previousQuestion: "tell me more about glasnost",
        previousResponseKey: "what were the benefits of glasnost",
        currentIntent: "glasnost",
        completedTopicResponses: [
            "what is glasnost",
            "why did you introduce glasnost",
            "what were the benefits of glasnost"
        ]
    };
    const prompts = [
        "why?", "how?", "when?", "where?", "who?", "what?",
        "tell me more", "explain more", "go on",
        "okay", "ok", "alright", "all right", "sure", "yes", "yeah", "yep", "absolutely", "continue",
        "and", "is that all?", "is that everything?", "anything else?", "what else?",
        "why is that?", "how so?", "what do you mean?",
        "what happened next?", "and then what?",
        "can you explain?", "could you explain?",
        "why did you", "how did you", "what did you",
        "what about that?", "and what about that?"
    ];

    for (const message of prompts) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                conversationId: "guest",
                context
            })
        });
        const result = await response.json();

        assert.equal(response.status, 200);
        assert.equal(
            result.responseKey,
            "tell me more about glasnost",
            `Unexpected response for "${message}"`
        );
        assert.equal(/off the top of my head/i.test(result.reply), false);
    }
});

/**
 * Check a follow-up after a topic offer is interpreted against the offered topic.
 * @param {import("node:test").TestContext} t
 */
test("follow-up questions after an offer use the suggested topic context", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "why?",
            conversationId: "guest",
            context: {
                previousQuestion: "tell me more about perestroika",
                previousResponseKey: "tell me more about perestroika",
                pendingSuggestion: "what is glasnost",
                completedTopicResponses: [
                    "what is glasnost",
                    "why did you introduce glasnost",
                    "what were the benefits of glasnost",
                    "tell me more about glasnost"
                ]
            }
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.responseKey, "what is glasnost");
    assert.match(result.reply, /glasnost/i);
});

/**
 * Check acknowledgements continue the current family topic through all curated answers.
 * @param {import("node:test").TestContext} t
 */
test("okay continues the current historical topic until it is exhausted", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    let context = null;
    const ask = async (message) => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                conversationId: "guest",
                context
            })
        });
        const result = await response.json();

        assert.equal(response.status, 200);
        context = result.context;
        return result;
    };

    const expectedKeys = [
        "tell me about your family",
        "did you work on a farm",
        "what was your family life like",
        "who was your wife",
        "do you have children",
        "did you have grandchildren"
    ];
    let result = await ask(expectedKeys[0]);
    assert.equal(result.responseKey, expectedKeys[0]);

    for (const responseKey of expectedKeys.slice(1)) {
        result = await ask("okay");
        assert.equal(result.responseKey, responseKey);
    }

    result = await ask("okay");
    assert.equal(result.responseKey, "default");
    assert.match(result.reply, /off the top of my head.*Wikipedia/i);
});

/**
 * Verify sequential historical answers, exhaustion messaging, and topic suggestions.
 * @param {import("node:test").TestContext} t
 */
test("chat replies progress through a topic and then report exhaustion", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    let context = null;
    /**
     * Send a guest message while carrying forward the stateless conversation context.
     * @param {string} message
     * @returns {Promise}
     */
    const ask = async (message) => {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                conversationId: "guest",
                context
            })
        });
        const result = await response.json();
        assert.equal(response.status, 200);
        context = result.context;
        return result;
    };

    const first = await ask("what is glasnost");
    assert.equal(first.responseKey, "what is glasnost");
    assert.equal(first.reply, responses["what is glasnost"][0].reply);

    const second = await ask("and");
    assert.equal(second.responseKey, "why did you introduce glasnost");

    const third = await ask("is that all?");
    assert.equal(third.responseKey, "what were the benefits of glasnost");

    const fourth = await ask("and");
    assert.equal(fourth.responseKey, "tell me more about glasnost");

    const exhausted = await ask("and");
    assert.equal(exhausted.responseKey, "default");
    assert.match(exhausted.reply, /off the top of my head.*Wikipedia/i);
    assert.ok(exhausted.suggestedResponseKey);
    assert.notEqual(exhausted.suggestedResponseKey, "what is glasnost");
    assert.match(exhausted.reply, /Would you like to talk about ".+" instead\?$/);
    assert.equal(context.pendingSuggestion, exhausted.suggestedResponseKey);

    const suggestedTopic = await ask("yes");
    assert.equal(suggestedTopic.responseKey, exhausted.suggestedResponseKey);
});

/**
 * Ensure greetings and jokes do not use the historical-topic exhaustion response.
 * @param {import("node:test").TestContext} t
 */
test("non-historical responses do not trigger the exhausted-topic reply", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    let context = null;
    for (const message of ["hello", "hello", "tell me a joke", "tell me a joke"]) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                conversationId: "guest",
                context
            })
        });
        const result = await response.json();

        assert.equal(response.status, 200);
        assert.equal(/off the top of my head/i.test(result.reply), false);
        context = result.context;
    }
});

/**
 * Confirm a pending clarification suggestion selects its proposed response key.
 * @param {import("node:test").TestContext} t
 */
test("chat replies use the confirmed response key as the selected intent", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/api", createChatRouter("test-secret"));

    const server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            message: "yes",
            conversationId: "guest",
            context: { pendingSuggestion: "what is glasnost" }
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.responseKey, "what is glasnost");
});
