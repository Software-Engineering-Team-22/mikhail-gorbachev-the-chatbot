const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const createChatRouter = require("../src/routes/chat");

test("chat replies expose a suggested topic for fallback responses", async (t) => {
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
            message: "xylophone meteorology",
            conversationId: "guest"
        })
    });
    const result = await response.json();

    assert.equal(response.status, 200);
    assert.equal(result.responseKey, "default");
    assert.equal(typeof result.suggestedResponseKey, "string");
    assert.ok(result.suggestedResponseKey.length > 0);
});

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
