// Python 25 in English: only the texts. The rest (code, data, correct answers) comes from ../py-25.js.
export default {
  aviso: "A **theory** topic: there's no code. The companies and their data are made up, except for the COMPAS case, which is real. The dates for the European law are the ones in force in December 2026.",
  paraQue: 'A supplier promises your boss that "their AI solves everything". She looks at you. You don\'t need to know how to program a neural network to give a good answer: you need to know **what type of AI it is, what data it has learnt from and what happens when it gets things wrong**. With this topic you\'ll be able to ask the right questions.',
  explicacion: {
    bullets: [
      "**Artificial intelligence (AI):** machines that do things we associate with people, such as reasoning, learning, creating or planning. It's a huge word: many techniques fit inside it.",
      "All of today's AI is **narrow (ANI)**: it does the task it was prepared for well. **General** AI **(AGI)**, able to learn any task as a person does, and **superintelligence (ASI)**, which would beat us at everything, don't exist yet.",
      "**Machine learning:** instead of you writing the rules, the program gets them from the **data**. If a person writes the rules, there's no learning.",
      "**Supervised:** it learns from cases that come with the answer, the **label**. **Unsupervised:** without answers, it looks for similarities. **Reinforcement:** it tries, receives a reward or a punishment, and adjusts.",
      "The solved cases are shared out: about 70% to **train** and 30% to **examine** (test). The model doesn't see the test until the end, as in a real exam.",
      "**Predictive AI:** it estimates something you don't know yet, such as tomorrow's sales. **Generative AI:** it creates new content, such as a text, an image or code.",
      "**Bias:** if the decisions in the past were unfair, the model learns them and repeats them, faster and looking neutral. You fight it with quality data, algorithms that can be explained, diverse teams and audits.",
      "**AI Act:** the European law on AI. It doesn't look at the technique, but at the **use**: the more harm it can do to people, the more it demands.",
    ],
    diagrama: { titulo: "Boxes inside boxes", pie: "Each box is **inside** the previous one. An assistant that writes texts is all four things at once. A decision tree is machine learning, but not deep learning." },
    operadoresTitulo: "The words you're going to hear at the office",
    operadoresColumnas: ["Concept", "What it is", "Example"],
    operadores: [
      ["Supervised. The answer is a **category**.", "Will they use the voucher? Yes or no", "Classification"],
      ["Supervised. The answer is an **amount**.", "How many euros will they spend?", "Regression"],
      ["Unsupervised. It joins the cases that are alike. You're the one who names the groups.", "Types of customer depending on how they browse", "Clustering"],
      ["Questions in a chain until you reach an answer. You can **read it and explain it**.", "Less than 5 years of experience? → Do they know Python? → …", "Decision tree"],
      ["A forest: many different trees that **vote**. It's usually right more often than a single one and it's harder to explain.", '300 trees: 210 say "yes" and yes wins', "Random forest"],
      ["Many small connected calculations, with an idea taken from the **brain**.", "Recognising a handwritten number", "Neural network"],
      ["Networks with **many layers**. It shines with photos, voice and text. It needs a lot of data, and it's hard to know why it answers what it answers.", "Looking for skin cancer in photos", "Deep learning"],
      ["AI Act: **banned**.", "Giving people points for how they behave", "Unacceptable risk"],
      ["AI Act: allowed with **many obligations**: quality data, documentation, human control.", "Choosing who gets hired", "High risk"],
      ["AI Act: you have to be **transparent**.", "A chatbot tells you that it's a machine", "Limited risk"],
      ["AI Act: no new obligations.", "The spam filter", "Minimal risk"],
    ],
    erroresTipicos: [
      'Asking for "an AI" without saying **which decision** you want to improve. Often a SQL query or a simple rule is enough.',
      "Believing the percentage of right answers without asking **which cases** it was measured with. If they're the same ones used for training, it says nothing.",
      'Thinking that a model is neutral because "it\'s maths". It learns from human decisions, with their injustices included.',
      "Accepting everything a generative AI writes. It's made so that the text **sounds** right, and it may be false.",
    ],
  },
  videos: [
    { nota: "In Spanish. How AI, machine learning, neural networks and deep learning fit together. It's from 2017: it doesn't talk about today's generative AI." },
  ],
  ejercicios: {
    e1: {
      contexto: 'An accountancy firm has four automatic processes for its invoices. On its website it advertises them all as "artificial intelligence".',
      enunciado: "Which of the four really uses **machine learning**?",
      opciones: [
        ["The one that suggests the accounting category for each invoice, after seeing 8,000 that the team classified", "Nobody has written the rules for it: it has got them from **8,000 solved examples**. If you give it more tomorrow, it may improve."],
        ["The one that sends every invoice over €3,000 to be checked", "It's a **rule** that a person has written: an `if`. It works very well, but it doesn't learn: the limit will be €3,000 until someone changes it."],
        ["The one that works out the VAT and adds it to the total", "It's a multiplication. It's always done the same way, and there's nothing to learn from the data."],
        ["The one that sends a reminder after 30 days if it hasn't been paid", "It looks at a date and follows a fixed order. It would be learning if, for example, it found out on its own **which day** is best for reminding each customer."],
      ],
    },
    e2: {
      contexto: "An online shoe shop has three ideas. To know which one is which, notice **what data** each one learns from.",
      enunciado: "What type of learning is each project, **from top to bottom**?",
      opciones: [
        ["Supervised, unsupervised, reinforcement", "In A you have the **answer** for each order. In B there are no answers, only similarities. In C each sale is a **reward**, and the system learns by trying."],
        ["Unsupervised, supervised, reinforcement", 'The first two are the wrong way round. "We know whether it was returned" is the label, so A is supervised. In B nobody has said which group each customer belongs to.'],
        ["Supervised, reinforcement, unsupervised", "A is right. But in B the system doesn't try anything or receive rewards: it only looks at data that already exists. The one that tries and adjusts is C."],
        ["Reinforcement, unsupervised, supervised", "B is right. In A nothing is tried: it learns from orders that are already finished. In C there's no list of correct answers, it discovers them by trying."],
      ],
    },
    e3: {
      contexto: "A supermarket orders four models. Before starting, the team has to know whether the answer will be a category or an amount.",
      enunciado: "Which one is a **regression** problem?",
      opciones: [
        ["How many kilos of strawberries will be sold tomorrow", "The answer is an **amount**: 40, 52.5, 61… It makes sense to say that you've fallen short by 3 kilos. That's regression."],
        ["Which of the shops, numbered from 1 to 5, each customer will buy in", 'The trap is the number. Shop 4 isn\'t "double" shop 2: it\'s a **name** written with figures. You choose one out of five, so it\'s classification.'],
        ["Whether or not a customer will use the discount voucher", "There are only two answers, yes or no: it's **classification**. It would be regression if they asked how many euros the customer will spend."],
        ["Which customers are alike, to make groups", "Here there's no answer to learn from. It's **clustering**, which is unsupervised learning."],
      ],
    },
    e4: {
      contexto: "A delivery company uses a tiny **random forest**, with three trees, to know which orders will arrive late. Each tree asks a single question.",
      enunciado: "An order comes in that's **12 km** away, with **3 parcels**, for a **Monday**. What does the model answer?",
      opciones: [
        ["Late, by 2 votes to 1", "Tree 1 says late (12 is more than 10), tree 2 says on time (3 isn't more than 4) and tree 3 says late (it's Monday). The **majority** wins."],
        ["Late, by 3 votes to 0", "That's the result, but it isn't unanimous. Tree 2 votes on time: 3 parcels aren't more than 4."],
        ["On time, by 2 votes to 1", "You've counted the wrong way round. Only tree 2 votes on time. The distance and the Monday push towards late."],
        ["Nothing: the trees don't agree", "They don't need to agree. That's the point of the forest: each tree gets different things wrong, and by **voting** they correct one another."],
      ],
    },
    e5: {
      contexto: 'A tile factory has a camera with AI that finds 99 out of every 100 cracks. The best person on the team finds 92. The director is delighted: "If it sees better than us, it can answer the suppliers\' emails too".',
      enunciado: "What do you explain?",
      opciones: [
        ["That it's a narrow AI: it only knows how to look for cracks", "Beating a person at **one** task doesn't make it intelligent in general. For the emails you'd need another system, prepared with texts. All of today's AI is like that: ANI."],
        ["That it's already an AGI, because it beats people", "An AGI could learn **any** task, as a person does. This one doesn't even know what an email is."],
        ["That it can, if it first sees many more tiles", "With more tiles it'll find the cracks better. You don't learn to write from photos of tiles."],
        ["That it isn't AI, because it doesn't talk or reason", "It is. Recognising what's in an image is one of the great applications of AI. Talking is just another one of them."],
      ],
    },
    e6: {
      contexto: "In a furniture shop's warehouse, on many afternoons the orders go out late. Each person works **one** time slot a day and prepares **60 orders** in it. They always put 12 in each slot, and the busy time changes depending on the day and the campaigns.",
      enunciado: 'These are yesterday\'s orders. The manager wants "something with AI". What do you suggest?',
      opciones: [
        ["Predictive AI: estimating the orders in each slot and sharing out the shifts according to the forecast", "Yesterday they needed 7, 7, 17 and 8 people: **39, and there were 48**. They aren't short of people, they're badly shared out. As the busy time changes, you have to forecast it with the history, the calendar and the campaigns. **What I'd say to the manager:** try it for a month, comparing the forecast with what really happens."],
        ["Generative AI: an assistant that answers the team's questions about how to prepare the orders", "It may be useful, but it doesn't fix this. From 15 to 18 there's room for 720 orders (12 × 60) and 980 came in: the 260 left over aren't because of questions."],
        ["No AI: hiring 5 more people for each slot", "The busy time would be covered, yes. But you'd pay for 20 more shifts a day to cover a three-hour gap, when in the other three slots there are already too many people."],
        ["Clustering: grouping the customers by the furniture they buy", "It's useful for Marketing: different adverts for each group. It doesn't say **how many** orders will come in tomorrow at 15:00, which is what decides the shifts."],
      ],
    },
    e7: {
      contexto: "An industrial laundry wants to know **which washing machine is going to break down** next week. It has three years of temperature and vibration, minute by minute. When a machine broke, they fixed it and that was that: nobody wrote it down anywhere. Only the repair invoices are left, on paper.",
      enunciado: 'A supplier says: "With all this data, you\'ll have the model in a month". What do you answer?',
      opciones: [
        ["That first you have to get from the invoices which machine failed and on which day, and write it down from today on", "There are millions of measurements and **not one answer**: the label is missing. Without knowing when there were breakdowns, the model can't learn what happens just before them. It's the least glamorous job, and the one that decides whether the project works."],
        ["Go ahead: three years of data, minute by minute, is more than enough", "It's a lot, but the main thing is missing. It's like studying with a thousand problems and **without the solutions**: you don't know when you've got it right."],
        ["That deep learning is better, because it learns on its own", "A bigger network needs **more** examples with an answer, not fewer. Changing technique doesn't bring back the breakdowns that nobody wrote down."],
        ["That a generative AI can make up the missing breakdowns", "You'd have dates that are believable and false. The model would learn to predict breakdowns that **didn't happen**."],
      ],
    },
    e8: {
      contexto: "A credit union wants a model that helps decide on loans. It has 3,000 finished ones, and it knows which were paid back. Its rules say two things:\n• Anyone who's refused a loan has to be given **the specific reason**\n• A person on the team has the last word",
      enunciado: "They've tried three models with the same **900 loans** that none of them had seen. Which one do you recommend?",
      opciones: [
        ["The decision tree", 'It gets 27 more loans wrong than the network, out of 900. In exchange, each answer comes with its path: "low income and two missed payments". That way you can give the reason, and whoever decides can **disagree** with the model. Here explaining is compulsory; being right three points more often isn\'t.'],
        ["The network with many layers, which is right most often", 'It would be the good one if only being right counted. But nobody could write the letter: the network gives a "no", and its reason is spread over thousands of calculations.'],
        ["The random forest, which is in the middle", "It looks like a good compromise, but it doesn't follow the rule. The answer comes from hundreds of trees that vote, and there isn't **one** reason to give the customer."],
        ["None of them: until it's 100% you can't use it", "No model is always right, and neither are people. That's why someone checks. What's useful is comparing it with **how it's decided today**."],
      ],
    },
    e9: {
      contexto: "A company receives hundreds of CVs and filters them with a model trained on **who it hired** over the last ten years. The men and women who have applied have very similar experience and studies. Even so, this is what comes out.",
      enunciado: 'The director of Human Resources isn\'t worried: "It can\'t discriminate, because we removed the column for sex". What do you say?',
      opciones: [
        ["That it can: it guesses it from other columns. The filter has to be stopped and audited", "**30%** of the men and **15%** of the women get through. A year out of work or the name of a women's team give away the sex without saying it. And if they used to hire more men, that's what it has learnt. **What I'd say to the director:** until you know why, a person should look at the CVs."],
        ["That it's true: without that column, the difference is chance", "With 1,000 similar candidates, twice as many getting through isn't bad luck. Removing the column removes **the word**, not the clues the others leave."],
        ["That they need more history: with twenty years instead of ten it'll be fixed", "It would be more decisions **of the same kind**. If the past was skewed, more past teaches the same lesson, and more strongly."],
        ["That it's enough to let 60 more women through, chosen at random", "The figure would look better, and the model would be just as bad. Besides, choosing at random isn't fair to anyone: neither the ones who get through nor the ones who don't."],
      ],
    },
    e10: {
      contexto: "A real case. **COMPAS** is a program in the United States that estimates whether a person who has been arrested will reoffend, and some judges look at it. In 2016, the journalists at ProPublica checked what had happened two years later. Among the people flagged as **high or medium risk**, a similar share reoffended: 63% of the Black ones and 59% of the white ones. Then they looked at the mistakes.",
      enunciado: "Read carefully who each percentage is about. What does this table show?",
      opciones: [
        ["That the mistakes aren't shared out equally: they harm some people and favour others", "Someone who wasn't going to reoffend had almost **double** the risk of being flagged if they were Black. With white people, the typical mistake was the opposite: treating someone who did reoffend as safe. That's why being right overall isn't enough: you have to look at the mistakes **group by group**."],
        ["That the program wrongly flagged 45% of Black people", 'Careful with the "of whom". It\'s 45% **of the ones who didn\'t reoffend**, not of all of them. You can\'t understand a percentage without knowing which group it\'s worked out on.'],
        ["That there's no problem: 63% and 59% are almost the same", "That figure is true and it doesn't tell the whole story: it's only about the people who were flagged. The 45 and 23 in the table say who **pays** for the mistakes."],
        ["That you fix it by removing race from the questions", "Race **wasn't** among the questions. There were others, such as whether a father or a mother had been in prison, which don't affect all groups equally."],
      ],
    },
    e11: {
      contexto: "A Spanish chain of shops wants to start four projects. The legal department asks you to sort them according to the **AI Act** before spending a single euro.",
      enunciado: "What do you hand in to the legal department?",
      opciones: [
        ["A minimal, B limited, C high, D banned", "The filter has no new obligations. The chatbot has to **say that it is one**. Deciding who works changes people's lives: high risk. And reading emotions at work is banned, except for health or safety. **What I'd say to the legal department:** D is ruled out, and C starts being documented now."],
        ["A minimal, B limited, C limited, D high", "A and B, right. But in C a notice isn't enough: a job depends on that score, and that's **high** risk. And D can't be done even with all the paperwork in order."],
        ["A minimal, B high, C high, D banned", "Only B is wrong. A complaints chatbot doesn't decide about anyone's life: it's enough for the customer to **know** that they're talking to a machine."],
        ["All four, high: they all use AI", "The law doesn't look at whether there's AI, but at **what it's used for**. Treating an email filter like a hiring program would cost time and money without protecting anyone."],
      ],
    },
    e12: {
      contexto: "A bus company answers **500 complaints a day**. A person takes 6 minutes to write each answer. They've tried a generative AI that drafts them:\n• Reading and approving a draft takes 1 and a half minutes\n• If the draft is wrong, the answer also has to be written again: 6 minutes",
      enunciado: "This is the result of one trial day. What do you recommend?",
      opciones: [
        ["Using it for the drafts, with a person reading them all before they're sent", "Reading 500 is 750 minutes, and redoing 40, another 240: **16 and a half hours, instead of 50**. You keep two thirds of the saving and no false promise goes out of the door. **What I'd say to the management:** write down each mistake; if almost all of them are about refunds, let a person write those."],
        ["Letting it answer on its own: it's right 92% of the time", "It sounds good until you turn it into people: **40 customers a day** with a bad answer, and 12 of them are promised money they aren't entitled to. In a month it's hundreds, and the company is responsible for what it signs."],
        ["Ruling it out: it has made 40 mistakes in one day", "The mistakes matter if they reach the customer. With someone reading first, they stay inside, and even redoing the 40 you save over 33 hours a day."],
        ["Changing it for a predictive AI, which makes fewer mistakes", "They do different things. A predictive one can estimate **which orders will end in a complaint**, and that helps, but it doesn't write the answer. And it makes mistakes too."],
      ],
    },
  },
  chuleta: {
    bullets: [
      "**Boxes**: AI → machine learning → deep learning → generative AI. Each one, inside the previous one.",
      "**ANI** (narrow): today's, one task. **AGI** (general) and **ASI** (superior to us): they don't exist yet.",
      "**Supervised**: with answers. **Classification** if it's a category, **regression** if it's an amount. **Unsupervised**: without answers, it makes groups. **Reinforcement**: rewards and punishments.",
      "**Train and test**: about 70% to learn and 30% to be examined. Only the mark in the test counts.",
      "**Models**: tree (can be explained) · random forest (many trees that vote) · deep learning (photos, voice and text; hard to explain).",
      "**Predictive**: estimates what you don't know. **Generative**: creates content, and you have to check it.",
      "**Bias**: it learns the injustices of the past. Removing a column isn't enough. Compare the mistakes **group by group**, audit and mix teams.",
      "**AI Act**: banned · high · limited (tell people) · minimal. Bans since 2/2025, transparency since 8/2026, high risk from 12/2027 (8/2028 if it's inside a regulated product).",
    ],
  },
  test: [
    { pregunta: "A hospital has **1,000 X-rays** with their diagnosis and wants to train a model. How does it use them?", opciones: ["700 to train and the other 300 to examine it", "All 1,000 to train, and then 300 of those to examine it", "All 1,000 to train: the more, the better", "300 to train and 700 to examine it"], explicacion: "The exam has to be with cases **it hasn't seen**. If you repeat 300 of the ones used for training, it may get them right from memory. Without an exam, you don't know whether it works. And with only 300 to learn from, you waste most of the examples." },
    { pregunta: "A program writes the product descriptions with a neural network with many layers. Which sentence is true?", opciones: ["It's generative AI, and also deep learning and machine learning", "It's generative AI, so it's no longer machine learning", "It's deep learning, but it isn't quite AI", "It's an AGI, because it writes like a person"], explicacion: "They're boxes, one inside another: if it's in the smallest one, it's in all of them. And writing well is **one** task: it's still narrow AI." },
    { pregunta: 'The director of a stationery shop wants "an AI that tells us how many orders we had each month last year". The orders are in a database. What do you suggest?', opciones: ["A SQL query", "A regression model", "A clustering by months", "A generative AI that works out the figure"], explicacion: "That **has already happened** and it's stored: you count it, you don't estimate it. A regression would make sense for next month's orders. And you don't ask a generative AI for a figure that the database gives you exactly." },
    { pregunta: "The Finance department asks for two things: **(1)** knowing how much money there will be in January and **(2)** writing a different email to each customer who owes an invoice. Which AI fits each one?", opciones: ["(1) predictive and (2) generative", "(1) generative and (2) predictive", "Both, predictive", "Both, generative"], explicacion: "The first one **estimates** something that hasn't happened yet, from the money coming in, the payments and the due dates. The second one **creates** a text. They often go together: one says who will pay late and the other writes to them." },
    { pregunta: "An answering machine with AI understands young people very well and older people terribly. It learnt from 9,000 recordings, and only 200 were of people over 65. What do you do first?", opciones: ["Gather more voices of older people and measure the mistakes by age", "Add 9,000 more recordings, shared out just like the current ones", "Publish only the percentage of right answers for everyone together", "Ask older people to speak more clearly"], explicacion: "With 200 out of 9,000, it has hardly heard that group. More recordings **shared out the same way** repeat the problem. And the overall figure hides it: as almost all the voices are young, it comes out high." },
  ],
};
