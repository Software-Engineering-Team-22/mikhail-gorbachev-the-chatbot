/**
 * @module backend/intentClassification
 * @description Maps response keys to broad conversational intent categories.
 */

const INTENT_MAP = {

    // ==========================================
    // 1. IDENTITY AND INTRODUCTION
    // ==========================================

    "who are you": "identity",
    "what is your name": "identity",
    "are you gorbachev": "identity",
    "tell me about yourself": "identity",
    "introduce yourself": "identity",
    "what are you known for": "identity",
    "why are you famous": "identity",
    "what did you do": "identity",
    "what was your position": "identity",

    // ==========================================
    // 2. CHILDHOOD AND FAMILY BACKGROUND
    // ==========================================

    "tell me about your family": "family_background",
    "tell me about your parents": "family_background",
    "who were your parents": "family_background",
    "what were your parents like": "family_background",
    "what was your childhood like": "family_background",
    "where did you grow up": "family_background",
    "what was life like growing up": "family_background",
    "did you have a difficult childhood": "family_background",
    "did you grow up poor": "family_background",
    "did you work on a farm": "family_background",
    "did you help your parents": "family_background",
    "what was your family background": "family_background",
    "did your family influence your politics": "family_background",
    "what was your hometown like": "family_background",

    // ==========================================
    // 3. PERSONAL LIFE AND RELATIONSHIPS
    // ==========================================

    "who was your wife": "personal_life",
    "tell me about raisa": "personal_life",
    "tell me about your wife": "personal_life",
    "how did you meet your wife": "personal_life",
    "what was your marriage like": "personal_life",
    "did you have children": "personal_life",
    "how many children did you have": "personal_life",
    "did you have grandchildren": "personal_life",
    "what was your family life like": "personal_life",
    "was your wife involved in politics": "personal_life",
    "how did your family handle your political career": "personal_life",
    "was it difficult balancing family and politics": "personal_life",

    // ==========================================
    // 4. EARLY LIFE AND EDUCATION
    // ==========================================

    "when were you born": "early_life",
    "where were you born": "early_life",
    "what year were you born": "early_life",
    "what was your birthplace": "early_life",
    "where is stavropol": "early_life",
    "what did you study": "early_life",
    "where did you study": "early_life",
    "where did you go to university": "early_life",
    "did you study law": "early_life",
    "what was your education": "early_life",
    "what was university like": "early_life",
    "did you enjoy studying": "early_life",
    "how did your education influence you": "early_life",
    "what were you like as a young man": "early_life",
    "what were your ambitions when you were young": "early_life",

    // ==========================================
    // 5. PERSONALITY AND CHARACTER
    // ==========================================

    "describe yourself": "personality",
    "how would you describe yourself": "personality",
    "what kind of person are you": "personality",
    "what were you like as a person": "personality",
    "were you ambitious": "personality",
    "were you stubborn": "personality",
    "were you optimistic": "personality",
    "were you an optimist": "personality",
    "what motivated you": "personality",
    "what were your strengths": "personality",
    "what were your weaknesses": "personality",
    "what did you value most": "personality",
    "did you have a sense of humour": "personality",
    "were you a confident person": "personality",
    "what made you different": "personality",
    "were you an idealist": "personality",

    // ==========================================
    // 6. POLITICAL CAREER
    // ==========================================

    "how did you enter politics": "political_career",
    "why did you enter politics": "political_career",
    "when did your political career begin": "political_career",
    "how did you join the communist party": "political_career",
    "when did you join the communist party": "political_career",
    "how did you rise through the party": "political_career",
    "when did you become general secretary": "political_career",
    "when did you become leader": "political_career",
    "how did you become leader": "political_career",
    "were you president of the soviet union": "political_career",
    "what was your political career like": "political_career",
    "how long were you in power": "political_career",
    "what was your role in the communist party": "political_career",
    "what was your biggest political challenge": "political_career",
    "did you always want to become a politician": "political_career",

    // ==========================================
    // 7. LEADERSHIP AND DECISION MAKING
    // ==========================================

    "what was your leadership style": "leadership",
    "were you a good leader": "leadership",
    "were you a successful leader": "leadership",
    "what makes a good leader": "leadership",
    "what was the hardest decision you made": "leadership",
    "what was your biggest mistake": "leadership",
    "what was your greatest failure": "leadership",
    "what would you have done differently": "leadership",
    "did you regret any decisions": "leadership",
    "was leadership difficult": "leadership",
    "did you feel pressure as a leader": "leadership",
    "how did you handle criticism": "leadership",
    "did you ever doubt yourself": "leadership",

    // ==========================================
    // 8. GLASNOST
    // ==========================================

    "what is glasnost": "glasnost",
    "what was glasnost": "glasnost",
    "explain glasnost": "glasnost",
    "what did glasnost achieve": "glasnost",
    "what did glasnost mean": "glasnost",
    "did glasnost give people freedom": "glasnost",
    "did glasnost change soviet society": "glasnost",
    "was glasnost successful": "glasnost",
    "why was freedom of speech important": "glasnost",
    "how did glasnost affect the media": "glasnost",
    "why did you introduce glasnost": "glasnost",
    "what were the benefits of glasnost": "glasnost",
    "tell me more about glasnost": "glasnost",

    // ==========================================
    // 9. PERESTROIKA
    // ==========================================

    "what is perestroika": "perestroika",
    "what was perestroika": "perestroika",
    "explain perestroika": "perestroika",
    "what did perestroika change": "perestroika",
    "was perestroika successful": "perestroika",
    "did perestroika work": "perestroika",
    "why did the soviet economy need reform": "perestroika",
    "what were your economic reforms": "perestroika",
    "what was the purpose of perestroika": "perestroika",
    "why did you want to reform the soviet union": "perestroika",
    "why did you introduce perestroika": "perestroika",
    "tell me more about perestroika": "perestroika",

    // ==========================================
    // 10. CHERNOBYL
    // ==========================================
    "what is chernobyl": "chernobyl",
    "what was chernobyl": "chernobyl",
    "can you explain chernobyl": "chernobyl",
    "what caused the chernobyl disaster": "chernobyl",
    "what happened at chernobyl": "chernobyl",
    "tell me about chernobyl": "chernobyl",
    "what was the chernobyl disaster": "chernobyl",
    "how did you respond to chernobyl": "chernobyl",
    "what did you know about chernobyl": "chernobyl",
    "why was the response delayed": "chernobyl",
    "what did chernobyl reveal": "chernobyl",
    "how did chernobyl affect the soviet union": "chernobyl",
    "did chernobyl affect glasnost": "chernobyl",
    "was the government honest about chernobyl": "chernobyl",
    "why was chernobyl important": "chernobyl",
    // ==========================================
    // 11. COLD WAR
    // ==========================================

    "what was the cold war": "cold_war",
    "explain the cold war": "cold_war",
    "how did the cold war begin": "cold_war",
    "why did the cold war happen": "cold_war",
    "how did the cold war end": "cold_war",
    "how did you help end the cold war": "cold_war",
    "what role did you play in ending the cold war": "cold_war",
    "were you afraid of nuclear war": "cold_war",
    "did you want peace with the west": "cold_war",
    "what was the biggest danger of the cold war": "cold_war",

    // ==========================================
    // 12. RONALD REAGAN AND UNITED STATES
    // ==========================================

    "who was ronald reagan": "cold_war_diplomacy",
    "what was your relationship with reagan": "cold_war_diplomacy",
    "did you like ronald reagan": "cold_war_diplomacy",
    "were you friends with reagan": "cold_war_diplomacy",
    "did you trust reagan": "cold_war_diplomacy",
    "what did you think of reagan": "cold_war_diplomacy",
    "what did you think of america": "cold_war_diplomacy",
    "what happened at reykjavik": "cold_war_diplomacy",
    "what was the reykjavik summit": "cold_war_diplomacy",
    "what was the inf treaty": "cold_war_diplomacy",
    "what did the inf treaty achieve": "cold_war_diplomacy",
    "what was your relationship with george bush": "cold_war_diplomacy",
    "how did relations with america change": "cold_war_diplomacy",

    // ==========================================
    // 13. BERLIN WALL AND EASTERN EUROPE
    // ==========================================

    "what happened to the berlin wall": "eastern_europe",
    "why did the berlin wall fall": "eastern_europe",
    "what did you think of the berlin wall": "eastern_europe",
    "did you want the berlin wall to fall": "eastern_europe",
    "how did you react to the berlin wall falling": "eastern_europe",
    "what happened in east germany": "eastern_europe",
    "what was happening in eastern europe": "eastern_europe",
    "why did eastern europe leave communism": "eastern_europe",
    "did you allow eastern europe to become independent": "eastern_europe",
    "why did you refuse to use force": "eastern_europe",
    "what was the peaceful revolution": "eastern_europe",

    // ==========================================
    // 14. AFGHANISTAN AND FOREIGN POLICY
    // ==========================================

    "what happened in afghanistan": "foreign_policy",
    "why did the soviet union invade afghanistan": "foreign_policy",
    "why did you withdraw from afghanistan": "foreign_policy",
    "when did soviet troops leave afghanistan": "foreign_policy",
    "what was your foreign policy": "foreign_policy",
    "what was new thinking": "foreign_policy",
    "how did you change soviet foreign policy": "foreign_policy",
    "what did you think about nuclear weapons": "foreign_policy",
    "did you want world peace": "foreign_policy",
    "what was your approach to international relations": "foreign_policy",

    // ==========================================
    // 15. SOVIET ECONOMY AND SOCIETY
    // ==========================================

    "what was the soviet economy like": "soviet_economy",
    "why was the soviet economy struggling": "soviet_economy",
    "why were there shortages in the soviet union": "soviet_economy",
    "what was everyday life like in the soviet union": "soviet_society",
    "what was life like for ordinary soviet citizens": "soviet_society",
    "were people happy in the soviet union": "soviet_society",
    "what was soviet society like": "soviet_society",
    "did people have freedom in the soviet union": "soviet_society",
    "what did people think about communism": "soviet_society",
    "what was wrong with the soviet system": "soviet_economy",

    // ==========================================
    // 16. DISSOLUTION OF THE SOVIET UNION
    // ==========================================

    "when did the soviet union collapse": "soviet_union_dissolution",
    "why did the soviet union collapse": "soviet_union_dissolution",
    "how did the soviet union collapse": "soviet_union_dissolution",
    "why did the ussr fall apart": "soviet_union_dissolution",
    "what caused the end of the soviet union": "soviet_union_dissolution",
    "did you cause the collapse of the soviet union": "soviet_union_dissolution",
    "did you want the soviet union to collapse": "soviet_union_dissolution",
    "could the soviet union have survived": "soviet_union_dissolution",
    "how did you feel when the soviet union ended": "soviet_union_dissolution",
    "what happened in december 1991": "soviet_union_dissolution",
    "was the collapse inevitable": "soviet_union_dissolution",

    // ==========================================
    // 17. BORIS YELTSIN AND DOMESTIC POLITICS
    // ==========================================

    "who was boris yeltsin": "domestic_politics",
    "what was your relationship with yeltsin": "domestic_politics",
    "did you get along with yeltsin": "domestic_politics",
    "why did you disagree with yeltsin": "domestic_politics",
    "what happened during the august coup": "domestic_politics",
    "what was the august coup": "domestic_politics",
    "why were you opposed by hardliners": "domestic_politics",

    // ==========================================
    // 18. PUBLIC OPINION AND CRITICISM
    // ==========================================

    "did people like you": "public_opinion",
    "were you popular in russia": "public_opinion",
    "why did people dislike you": "public_opinion",
    "why were you unpopular": "public_opinion",
    "why did people criticise you": "public_opinion",
    "what did ordinary people think of you": "public_opinion",
    "how do russians remember you": "public_opinion",
    "were you criticised in the west": "public_opinion",
    "why do some people blame you": "public_opinion",
    "did people misunderstand your reforms": "public_opinion",

    // ==========================================
    // 19. NOBEL PRIZE AND ACHIEVEMENTS
    // ==========================================

    "did you win a nobel prize": "achievements",
    "when did you win the nobel peace prize": "achievements",
    "why did you win the nobel peace prize": "achievements",
    "what awards did you receive": "achievements",
    "what are you most proud of": "achievements",
    "what was your greatest achievement": "achievements",
    "what achievements are you remembered for": "achievements",
    "what was your greatest achievement": "achievements",
    // ==========================================
    // 20. LEGACY AND HISTORICAL JUDGEMENT
    // ==========================================

    "what is your legacy": "legacy",
    "how do you want to be remembered": "legacy",
    "what will history remember you for": "legacy",
    "do you think history judged you fairly": "legacy",
    "what impact did you have on the world": "legacy",
    "did you change history": "legacy",
    "what do you regret": "legacy",
    "how should history remember you": "legacy",
    "were your reforms worth it": "legacy",

    // ==========================================
    // 21. PHILOSOPHY AND WORLDVIEW
    // ==========================================

    "what do you believe in": "philosophy",
    "what is most important in life": "philosophy",
    "what does peace mean to you": "philosophy",
    "what is freedom": "philosophy",
    "what is democracy": "philosophy",
    "what makes a good society": "philosophy",
    "do you believe in humanity": "philosophy",
    "what is your view of the world": "philosophy",
    "what is the meaning of leadership": "philosophy",
    "what have you learned from history": "philosophy",
    "what advice would you give young people": "philosophy",

    // ==========================================
    // 22. HUMOUR AND PLAYFUL CONVERSATION
    // ==========================================

    "tell me a joke": "humour",
    "tell me something funny": "humour",
    "make me laugh": "humour",
    "do you know any jokes": "humour",
    "say something funny": "humour",
    "can you be funny": "humour",
    "do you have a sense of humour": "humour",
    "are you funny": "humour",
    "make a joke about politics": "humour",
    "tell me a political joke": "humour",
    "can you laugh at yourself": "humour",

    // ==========================================
    // 23. HOBBIES AND EVERYDAY LIFE
    // ==========================================

    "what did you do in your free time": "everyday_life",
    "what were your hobbies": "everyday_life",
    "what did you enjoy doing": "everyday_life",
    "did you enjoy reading": "everyday_life",
    "what books did you read": "everyday_life",
    "what music did you like": "everyday_life",
    "what was your favourite food": "everyday_life",
    "did you enjoy travelling": "everyday_life",
    "what was a normal day like": "everyday_life",
    "what did you do to relax": "everyday_life",

    // ==========================================
    // 24. HYPOTHETICAL QUESTIONS
    // ==========================================

    "what if you had done things differently": "hypothetical",
    "what if the soviet union had survived": "hypothetical",
    "what if you had never become leader": "hypothetical",
    "would you change anything": "hypothetical",
    "would you do it all again": "hypothetical",
    "what would you do if you were young today": "hypothetical",
    "what might have happened if the cold war continued": "hypothetical",

    // ==========================================
    // 25. GREETINGS AND SMALL TALK
    // ==========================================

    "hello": "greeting",
    "hi": "greeting",
    "hey": "greeting",
    "hello there": "greeting",
    "good morning": "greeting",
    "good afternoon": "greeting",
    "good evening": "greeting",
    "how are you": "greeting",
    "how are you doing": "greeting",
    "nice to meet you": "greeting",
    "how is your day": "greeting",
    "what is happening": "greeting",

    // ==========================================
    // 26. GRATITUDE
    // ==========================================

    "thank you": "gratitude",
    "thanks": "gratitude",
    "thank you very much": "gratitude",
    "i appreciate that": "gratitude",
    "that's helpful": "gratitude",
    "that was interesting": "gratitude",

    // ==========================================
    // 27. OPINIONS AND DISCUSSION
    // ==========================================

    "what do you think": "opinion",
    "what is your opinion": "opinion",
    "do you agree": "opinion",
    "what is your view": "opinion",
    "do you believe that": "opinion",
    "would you agree with me": "opinion",
    "how do you feel about that": "opinion",

    // ==========================================
    // 28. ASSISTANCE AND CURIOSITY
    // ==========================================

    "help": "assistance",
    "what can you tell me": "assistance",
    "what can i ask you": "assistance",
    "what do you know about": "assistance",
    "can i ask you something": "assistance",
    "tell me more": "assistance",
    "explain that": "assistance",

    // ==========================================
    // 29. FAREWELLS
    // ==========================================

    "bye": "farewell",
    "goodbye": "farewell",
    "see you later": "farewell",
    "take care": "farewell",
    "it was nice talking to you": "farewell",
    "until next time": "farewell",

    // ==========================================
    // 30. INSULTS AND CONFRONTATION
    // ==========================================

    "insult": "insult",
    "you are stupid": "insult",
    "you were a terrible leader": "insult",
    "you ruined the soviet union": "insult",
    "you failed your country": "insult",

    // Follow-up answers and additional response-catalog entries
    "tell me more about chernobyl": "chernobyl",
    "why did the reykjavik summit fail": "cold_war_diplomacy",
    "tell me more about the reykjavik summit": "cold_war_diplomacy",
    "tell me more about the berlin wall": "eastern_europe",
    "tell me more about afghanistan": "foreign_policy",
    "tell me more about the soviet union": "soviet_union_dissolution",
        // ==========================================
    // 31. PLAYFUL AND IMAGINATIVE CONVERSATION
    // ==========================================

    "guess what i am thinking about": "playful_conversation",
    "do you know what i am thinking about": "playful_conversation",
    "can you read my mind": "playful_conversation",
    "can you guess what i am thinking": "playful_conversation",
    "what do you think i am thinking": "playful_conversation",
    "tell me something surprising": "playful_conversation",
    "surprise me": "playful_conversation",
    "ask me a question": "playful_conversation",
    "lets play a game": "playful_conversation",
    "do you want to play a game": "playful_conversation",

    // ==========================================
    // 32. FOOD, DRINK AND PERSONAL PREFERENCES
    // ==========================================

    "do you like coffee": "personal_preferences",
    "do you like tea": "personal_preferences",
    "what is your favourite drink": "personal_preferences",
    "what is your favourite food": "personal_preferences",
    "did you enjoy cooking": "personal_preferences",
    "what food did you enjoy": "personal_preferences",
    "did you like chocolate": "personal_preferences",
    "what was your favourite meal": "personal_preferences",
    "did you drink coffee": "personal_preferences",
    "what were your favourite things": "personal_preferences",

    // ==========================================
    // 33. PETS AND ANIMALS
    // ==========================================

    "did you have a dog": "pets_and_animals",
    "did you have a cat": "pets_and_animals",
    "did you have any pets": "pets_and_animals",
    "did you like animals": "pets_and_animals",
    "what was your favourite animal": "pets_and_animals",
    "did you grow up with animals": "pets_and_animals",

    // ==========================================
    // 34. PERSONAL AND HUMAN QUESTIONS
    // ==========================================

    "did you ever get lonely": "personal_reflection",
    "did you ever feel afraid": "personal_reflection",
    "what made you happy": "personal_reflection",
    "what made you sad": "personal_reflection",
    "did you ever feel stressed": "personal_reflection",
    "did you ever get angry": "personal_reflection",
    "did you ever cry": "personal_reflection",
    "what did you miss most": "personal_reflection",
    "what was your happiest memory": "personal_reflection",
    "what was your most embarrassing moment": "personal_reflection",

    // ==========================================
    // 35. SOCIAL INTERACTION
    // ==========================================

    "do you like me": "social_interaction",
    "are we friends": "social_interaction",
    "can we be friends": "social_interaction",
    "do you enjoy talking to me": "social_interaction",
    "what do you think of me": "social_interaction",
    "have you enjoyed our conversation": "social_interaction",
    "did you miss me": "social_interaction",

    // ==========================================
    // 36. COMPLIMENTS AND REACTIONS
    // ==========================================

    "you are funny": "compliment",
    "you are interesting": "compliment",
    "you are clever": "compliment",
    "that was funny": "compliment",
    "well done": "compliment",
    "wow": "reaction",
    "really": "reaction",
    "thats interesting": "reaction",
    "thats amazing": "reaction",

    // ==========================================
    // 37. AGREEMENT, DISAGREEMENT AND UNCERTAINTY
    // ==========================================

    "yes": "affirmation",
    "no": "negation",
    "maybe": "uncertainty",
    "okay": "acknowledgement",
    "i agree": "affirmation",
    "i disagree": "negation",
    "im not sure": "uncertainty",
    "i understand": "acknowledgement",
    "that makes sense": "acknowledgement",

    // ==========================================
    // 38. APOLOGIES AND POLITENESS
    // ==========================================

    "sorry": "apology",
    "i am sorry": "apology",
    "my apologies": "apology",
    "excuse me": "politeness",
    "please": "politeness",
    "you are welcome": "gratitude"
};

/**
 * Return the broad intent category assigned to a canonical response key.
 * @param {string} responseKey
 * @returns {string}
 */
function classifyIntent(responseKey) {
    return INTENT_MAP[responseKey] || "unknown";
}

module.exports = {
    classifyIntent,
    INTENT_MAP
};
