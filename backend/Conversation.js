
/**
 * @module backend/Conversation
 * @description Mongoose model for saved chat conversations.
 */
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: String,
    messages: [
        {
            role: String,
            text: String,
            imageUrl: String,
            imageAlt: String,
            createdAt: {
                type: Date,
                default: Date.now,
            },
        },
    ],
    context: {
        currentTopic: {
            type: String,
            default: null
        },
        currentIntent: {
            type: String,
            default: null
        },
        previousQuestion: {
            type: String,
            default: null
        },
        previousResponseKey: {
            type: String,
            default: null
        },
        previousResponse: {
            type: String,
            default: null
        },
        pendingSuggestion: {
            type: String,
            default: null
        },
        lastSuggestedResponseKey: {
            type: String,
            default: null
        },
        completedTopicResponses: {
            type: [String],
            default: []
        },
        lastUpdated: {
            type: Date,
            default: null
        }
    }
}, { timestamps: true });

module.exports = mongoose.model("Conversation", conversationSchema);
