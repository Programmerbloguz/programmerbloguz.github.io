// Practice sections: every skill split into the sub-skills a teacher would train one by one, from easy to hard.
// kind: talk (Arthur leads), cue (timed solo speech), quiz (starter set here, endless sets from the AI), num / spell / pairs (made on the device), dict (dictation), write (checked essay), link (another screen).
const mc = (p, o, a, y, t) => ["mc", p, o, a, y, t], gap = (p, a, y, t) => ["gap", p, null, a, y, t], ord = (l, y) => ["order", "Gaplarni to'g'ri tartibda bosing.", l, 0, y];
export const SKILLS = {
  speaking: { t: "Speaking", u: "Gapirish", d: "Ishonch, ravonlik va fikrni davom ettirish", tasks: ["talk", "shadow", "talk2"] },
  listening: { t: "Listening", u: "Tinglash", d: "Tez nutq, raqam, ism va gap oqimini ushlash", tasks: ["listen", "video", "film"] },
  reading: { t: "Reading", u: "O'qish", d: "Asosiy fikr, aniq ma'lumot va yashirin ma'no", tasks: ["read"] },
  writing: { t: "Writing", u: "Yozish", d: "Reja, bog'lanish va aniq gaplar", tasks: ["write", "paper"] },
  vocabulary: { t: "Vocabulary", u: "So'z boyligi", d: "So'zni juftligi bilan yodlash va ishlatish", tasks: ["warm"] },
  grammar: { t: "Grammar", u: "Grammatika", d: "Gapirganda to'xtatib qo'yadigan xatolarni yopish", tasks: ["grammar", "errors"] }
};
export const CUES = [
  ["Describe a person who makes you laugh.", ["who this person is", "how you know them", "what they do that is funny", "why laughing with them is important to you"]],
  ["Describe a skill you would like to learn.", ["what the skill is", "why you want it", "how you would learn it", "how it would change your life"]],
  ["Describe a place where you can think clearly.", ["where it is", "when you go there", "what you do there", "why it helps you"]],
  ["Describe a mistake that taught you something.", ["what happened", "what you did wrong", "how you solved it", "what you learned"]],
  ["Describe a piece of technology you could not live without.", ["what it is", "how you use it", "how life was before it", "why you need it so much"]],
  ["Describe a journey you still remember well.", ["where you went", "who was with you", "what happened on the way", "why you remember it"]],
  ["Describe a time when you had to wait for something.", ["what you were waiting for", "how long it took", "what you did meanwhile", "how you felt"]],
  ["Describe a book or film that changed your opinion.", ["what it was about", "what you thought before", "what you think now", "who you would recommend it to"]],
  ["Describe a business idea you like.", ["what the idea is", "who would pay for it", "what could go wrong", "why it might succeed"]],
  ["Describe a rule you disagree with.", ["what the rule is", "who made it", "why you disagree", "how you would change it"]],
  ["Describe an important decision you made.", ["what the decision was", "what the options were", "who helped you", "whether it was right"]],
  ["Describe a goal you are working on now.", ["what it is", "when you started", "what is difficult", "how you will feel when you reach it"]]
];
export const ESSAYS = [
  ["Email", "You borrowed a book from a friend and lost it. Write an email (120+ words): explain what happened, apologise, suggest what you will do."],
  ["Fikr", "Some people think that students should work while they study. Others disagree. Give your opinion with two reasons and examples (150+ words)."],
  ["Ikki tomon", "Many people now work from home. What are the advantages and disadvantages? (180+ words)"],
  ["Muammo", "In many cities traffic is getting worse. What are the causes, and what can be done? (200+ words)"],
  ["Bahs", "Artificial intelligence will do more harm than good. To what extent do you agree or disagree? (250+ words)"],
  ["Rasmiy xat", "You want to study abroad for one semester. Write a formal letter to the university asking for information and explaining why you chose it (150+ words)."]
];
export const PAIRS = [["ship", "sheep"], ["live", "leave"], ["bad", "bed"], ["man", "men"], ["cut", "cat"], ["work", "walk"], ["think", "sink"], ["three", "tree"], ["wine", "vine"], ["west", "vest"], ["full", "fool"], ["hat", "heart"], ["thin", "tin"], ["very", "wary"], ["law", "low"], ["not", "note"], ["bird", "bed"], ["price", "prize"]];
export const NAMES = ["Harrison", "Whitby", "Caldwell", "Fitzgerald", "Pemberton", "Yates", "Quigley", "Ashworth", "Bramley", "Jennings", "Kowalski", "Vaughan", "Thornbury", "Mackenzie", "Lindqvist", "Oxenham"];
export const DRILLS = [
  // speaking
  { id: "s-p1", s: "speaking", t: "Part 1: qisqa javobni kengaytirish", d: "Javob, sabab, misol. Har savolga 3–4 gap.", k: "talk", b: "an IELTS-style Part 1 warm-up. Ask short everyday questions one at a time (home, study, food, weather, hobbies). The student should answer in three or four sentences: answer, reason, example. If the answer is shorter, ask them to extend it before the next question. Original questions only." },
  { id: "s-p2", s: "speaking", t: "Part 2: ikki daqiqalik nutq", d: "1 daqiqa reja, 2 daqiqa to'xtamay gapirish.", k: "cue", plan: 60, runs: [120] },
  { id: "s-p3", s: "speaking", t: "Part 3: chuqur bahs", d: "Fikr, sabab, solishtirish, kelajak haqida taxmin.", k: "talk", b: "an IELTS-style Part 3 discussion about society, education, technology or work. Ask abstract questions, push for reasons, comparison, another point of view and predictions. Teach one useful phrase for each kind of answer. Original questions only." },
  { id: "s-flu", s: "speaking", t: "Fluency: bitta hikoya, uch marta", d: "2 daqiqa, 1,5 daqiqa, 1 daqiqa. Har safar ravonroq.", k: "cue", plan: 30, runs: [120, 90, 60] },
  { id: "s-coh", s: "speaking", t: "Coherence: fikrni ulab gapirish", d: "Vaqt yutish, qo'shish, qarshi qo'yish iboralari.", k: "quiz", spec: "spoken discourse markers that keep a B1-B2 answer coherent (giving a reason, contrasting, buying time, giving an example, returning to the point)", q: [
    mc("I love my city. ___, the traffic can be terrible.", ["Having said that", "For example", "So", "First of all"], 0, "Qarshi fikr: Having said that = shunga qaramay."),
    mc("Savolga darrov javob topolmadingiz. Qaysi ibora vaqt beradi?", ["That's an interesting question. Let me think.", "I don't know.", "Repeat, please, repeat.", "No comment."], 0, "Tabiiy pauza: jim qolmaysiz."),
    mc("I'd like to live abroad, mainly ___ I want to meet different people.", ["because of", "because", "although", "so that"], 1, "because + gap; because of + ot."),
    mc("There are many ways to relax. ___, I go swimming twice a week.", ["However", "For instance", "Otherwise", "In spite of"], 1, "Misol: For instance."),
    mc("Mavzudan chiqib ketdingiz va qaytmoqchisiz:", ["Anyway, as I was saying, …", "In conclusion, …", "By the way, …", "On the one hand, …"], 0, "Anyway, as I was saying = gapimga qaytsam."),
    ord(["Well, I'd say my favourite season is autumn.", "The main reason is that the weather is neither hot nor cold.", "For example, last October I walked in the mountains almost every weekend.", "So, all in all, it's the time of year when I feel happiest."], "Javob, sabab, misol, xulosa.")] },
  { id: "s-stress", s: "speaking", t: "Pronunciation: urg'u qayerda?", d: "Noto'g'ri urg'u so'zni tanib bo'lmas qiladi.", k: "quiz", say: 1, spec: "word stress: ask which syllable is stressed; options are the word written in syllables with one syllable in capitals", q: [
    mc("photographer", ["PHO-to-gra-pher", "pho-TO-gra-pher", "pho-to-GRA-pher"], 1, "pho-TO-gra-pher, lekin PHO-to-graph."),
    mc("economy", ["E-co-no-my", "e-CO-no-my", "e-co-NO-my"], 1, "e-CO-no-my, lekin e-co-NOM-ic."),
    mc("comfortable", ["COMF-ta-ble", "com-FOR-ta-ble", "com-for-TA-ble"], 0, "3 bo'g'im eshitiladi: COMF-ta-ble."),
    mc("politician", ["PO-li-ti-cian", "po-LI-ti-cian", "po-li-TI-cian"], 2, "-cian, -tion, -sion oldidagi bo'g'im urg'uli."),
    mc("develop", ["DE-ve-lop", "de-VE-lop", "de-ve-LOP"], 1, "de-VE-lop."),
    mc("technology", ["TECH-no-lo-gy", "tech-NO-lo-gy", "tech-no-LO-gy"], 1, "-logy oldidagi bo'g'im urg'uli.")] },
  { id: "s-para", s: "speaking", t: "Paraphrase: so'z esga kelmasa", d: "Bilmagan so'zni tushuntirib o'tib ketish.", k: "talk", b: "a description game. Take turns: the student describes an object, job or idea without naming it and you guess; then you do the same. Teach phrases such as 'It's a kind of…', 'You use it to…', 'It's the opposite of…'. Keep score cheerfully." },
  // listening
  { id: "l-num", s: "listening", t: "Raqam, narx va vaqt", d: "15 va 50, telefon, sana. Har safar yangi.", k: "num" },
  { id: "l-spell", s: "listening", t: "Ism va harflar", d: "Part 1 da eng ko'p ball shu yerda yo'qoladi.", k: "spell" },
  { id: "l-pairs", s: "listening", t: "O'xshash tovushlar", d: "ship yoki sheep, think yoki sink.", k: "pairs" },
  { id: "l-dict", s: "listening", t: "Diktant", d: "Gapni eshitib, aynan yozing.", k: "dict" },
  { id: "l-sign", s: "listening", t: "Part 4: ma'ruza belgilari", d: "Keyin nima kelishini iboradan oldindan bilish.", k: "quiz", spec: "lecture signposting phrases: given a phrase from a talk, choose what the speaker will do next", q: [
    mc("\"Now, let's turn to the second cause.\" Endi nima bo'ladi?", ["Xulosa", "Yangi band", "Misol", "Savol"], 1, "turn to = …ga o'tish."),
    mc("\"To put it another way, …\"", ["Boshqa mavzu", "Xuddi shu fikr soddaroq", "Qarshi fikr", "Raqamlar"], 1, "Tushunmagan bo'lsangiz, ikkinchi imkon."),
    mc("\"You might think this is good news. In fact, …\"", ["Fikr tasdiqlanadi", "Fikr rad etiladi", "Tanaffus", "Tarix"], 1, "In fact dan keyin haqiqiy javob keladi."),
    mc("\"What's really striking here is …\"", ["Muhim nuqta", "Kichik izoh", "Uzr", "Uy vazifasi"], 0, "Javob ko'pincha shu gapda."),
    mc("\"Sorry, did I say fifteen? I meant fifty.\" Qaysi raqam yoziladi?", ["15", "50", "Ikkalasi", "Hech qaysi"], 1, "Tuzatish tuzog'i: oxirgi aytilgani to'g'ri."),
    mc("\"I'll come back to that in a moment.\"", ["Hozir tushuntiradi", "Keyinroq tushuntiradi", "Tushuntirmaydi", "Savol beradi"], 1, "Hozircha belgilab qo'ying.")] },
  { id: "l-arch", s: "listening", t: "Audio kutubxona", d: "O'tgan kunlarning barcha matnlari, ovozi bilan.", k: "arch", m: "listen" },
  // reading
  { id: "r-skim", s: "reading", t: "Skimming: sarlavha topish", d: "Har so'zni emas, asosiy fikrni o'qing.", k: "quiz", spec: "matching headings: give a 40-60 word paragraph and four possible headings; exactly one fits the whole paragraph, the others match only a detail", q: [
    mc("Eng mos sarlavha qaysi?", ["The price of coffee", "How a drink became a meeting place", "Why students sleep badly", "The history of London"], 1, "Butun matn kofexonaning uchrashuv joyi bo'lgani haqida.", "In the seventeenth century, London coffee houses sold more than coffee. For a penny, anyone could sit down, read the newspapers and argue about politics. Merchants made deals there, and writers met their readers. The cup was cheap; the conversation was the real product."),
    mc("Eng mos sarlavha qaysi?", ["Birds that cannot fly", "A useful enemy", "Farming in winter", "How to build a nest"], 1, "Dushman deb o'ylangan qush foydali chiqqan.", "Farmers used to chase starlings away because they ate fruit. Then insects appeared in huge numbers and destroyed whole fields. Researchers discovered that the birds had been eating thousands of insects every day. Today some farmers build boxes to invite them back."),
    mc("Eng mos sarlavha qaysi?", ["Sleep and memory", "Buying a better bed", "The dangers of phones", "Dreams of animals"], 0, "Tajriba uyqu va xotira haqida.", "Two groups learned the same list of words in the evening. One group slept for eight hours; the other stayed awake. The next day, the sleepers remembered far more. While we rest, it seems, the brain repeats what it has learned and puts it in order.")] },
  { id: "r-tf", s: "reading", t: "True, False yoki Not Given", d: "Eng ko'p xato qilinadigan savol turi.", k: "quiz", spec: "True / False / Not Given: a 40-60 word passage plus one statement; options are exactly True, False, Not Given; mix all three answers", q: [
    mc("The museum is free for everyone.", ["True", "False", "Not Given"], 1, "Faqat 18 yoshgacha bepul.", "The museum opened in 1998 and is visited by about two hundred thousand people a year. Entrance is free for visitors under eighteen. The most popular room contains old maps."),
    mc("The maps were drawn by sailors.", ["True", "False", "Not Given"], 2, "Kim chizgani aytilmagan. O'zingiz taxmin qilmang.", "The museum opened in 1998 and is visited by about two hundred thousand people a year. Entrance is free for visitors under eighteen. The most popular room contains old maps."),
    mc("Lena changed her job because of money.", ["True", "False", "Not Given"], 1, "Maosh kamroq bo'lsa ham o'tgan.", "Lena left a well-paid job in a bank to open a bicycle repair shop. She earns less now, but she says she has never slept better. Her brother helps her at weekends."),
    mc("Lena gets help from a family member.", ["True", "False", "Not Given"], 0, "her brother = a family member.", "Lena left a well-paid job in a bank to open a bicycle repair shop. She earns less now, but she says she has never slept better. Her brother helps her at weekends."),
    mc("Lena's shop is in the city centre.", ["True", "False", "Not Given"], 2, "Joyi haqida gap yo'q.", "Lena left a well-paid job in a bank to open a bicycle repair shop. She earns less now, but she says she has never slept better. Her brother helps her at weekends.")] },
  { id: "r-ref", s: "reading", t: "Cohesion: bu so'z nimaga ishora?", d: "it, this, they, such. Matnni ushlab turgan iplar.", k: "quiz", spec: "reference words in a text: ask what a pronoun or 'this/such/the former' refers to", q: [
    mc("\"They\" kimlar?", ["the cities", "the drivers", "the electric buses", "the streets"], 2, "Shovqinsiz bo'lgan narsa: avtobuslar.", "Several cities have bought electric buses. They are quieter than the old ones, although drivers needed special training."),
    mc("\"This\" nimani bildiradi?", ["the library", "closing at five", "the students", "a letter"], 1, "This butun oldingi gapga ishora qiladi.", "The library now closes at five. This has upset many students, who have written a letter to the director."),
    mc("\"the latter\" qaysi?", ["trains", "planes", "tickets", "passengers"], 1, "the former = birinchisi, the latter = ikkinchisi.", "Passengers can choose between trains and planes. The latter are faster but pollute much more."),
    mc("\"such habits\" qaysi odatlar?", ["reading and running", "sleeping late", "waking early and planning the day", "working at night"], 2, "such = oldin aytilganlar kabi.", "Many leaders wake up early and plan their day on paper. Such habits are simple, but few people keep them for years."),
    mc("\"one\" nima?", ["a phone", "a teacher", "a question", "a lesson"], 2, "one = a question.", "If you have a question, don't wait until the end of the lesson. Asking one early often helps the whole class.")] },
  { id: "r-guess", s: "reading", t: "Notanish so'zni topish", d: "Lug'atsiz, gap ichidan ma'no chiqarish.", k: "quiz", spec: "guessing an unknown B2-C1 word from context: a two-sentence passage and four Uzbek meanings", q: [
    mc("\"scarce\" nima?", ["ko'p", "kam topiladigan", "arzon", "iflos"], 1, "Sabab: yomg'ir yo'q, har tomchi asraladi.", "It hasn't rained for months and water is scarce. Families save every drop."),
    mc("\"reluctant\" nima?", ["xursand", "istamay turgan", "charchagan", "boy"], 1, "Uch marta so'rashga to'g'ri kelgan.", "He was reluctant to talk about the accident. We had to ask him three times."),
    mc("\"thrive\" nima?", ["gullab-yashnamoq", "o'lmoq", "yashirinmoq", "kutmoq"], 0, "Tez o'sadi, hamma joyda bor.", "These plants thrive in hot weather. By July they cover the whole garden."),
    mc("\"alibi\" nima?", ["qurol", "guvoh yo'qligi", "jinoyat paytida boshqa joyda bo'lganlik dalili", "jazo"], 2, "Kamera boshqa shaharda ekanini ko'rsatgan.", "The man had a perfect alibi: at the time of the robbery, a camera filmed him in another city.")] },
  { id: "r-arch", s: "reading", t: "Matnlar kutubxonasi", d: "O'tgan kunlarning barcha o'qish matnlari.", k: "arch", m: "read" },
  // writing
  { id: "w-link", s: "writing", t: "Cohesion: bog'lovchi so'zlar", d: "Fikrlar sakramaydi, bir-biriga ulanadi.", k: "quiz", spec: "written linking words (however, therefore, despite, whereas, moreover, as a result) in B1-B2 sentences", q: [
    mc("The plan was cheap. ___, nobody supported it.", ["Therefore", "However", "Moreover", "For example"], 1, "Qarama-qarshilik."),
    mc("___ the rain, the match continued.", ["Although", "Despite", "Because", "However"], 1, "Despite + ot; Although + gap."),
    mc("My sister loves cities, ___ I prefer villages.", ["whereas", "therefore", "so that", "despite"], 0, "Ikki narsani solishtirish."),
    mc("Prices rose sharply. ___, many families stopped eating out.", ["As a result", "In contrast", "For instance", "Similarly"], 0, "Natija."),
    mc("Online courses are flexible. ___, they are often free.", ["However", "Moreover", "Despite", "Whereas"], 1, "Yana bir ijobiy fikr qo'shish."),
    gap("I took a taxi ___ order not to be late.", "in", "in order (not) to = maqsad.")] },
  { id: "w-order", s: "writing", t: "Coherence: abzats qurish", d: "Asosiy gap, tushuntirish, misol, xulosa.", k: "quiz", spec: "ordering sentences: use type order with 4 sentences forming one clear paragraph (topic sentence, explanation, example, closing)", q: [
    ord(["Working from home has one clear advantage: it saves time.", "Many employees no longer spend hours on buses or in traffic.", "A friend of mine, for instance, now uses that time to study German.", "In this way, a small change at work can improve a whole life."], "Asosiy fikr, izoh, misol, xulosa."),
    ord(["The number of tourists in the town has doubled.", "This growth has created new jobs in hotels and cafés.", "However, it has also made flats too expensive for local families.", "The council must therefore protect housing as well as business."], "This, However, therefore tartibni ko'rsatib turibdi."),
    ord(["Some people believe that exams should be cancelled.", "They argue that one bad day can decide a student's future.", "While this is sometimes true, exams still give everyone the same chance.", "For this reason, I think they should be improved rather than removed."], "Fikr, sabab, javob, xulosa.")] },
  { id: "w-para", s: "writing", t: "Savolni o'z so'zi bilan aytish", d: "Kirish gapining yarmi shu.", k: "quiz", spec: "choosing the best paraphrase of an essay question: same meaning, different words and grammar, no change of meaning", q: [
    mc("\"More and more people live in cities.\"", ["Fewer people live in cities.", "The number of city residents is growing.", "Cities are more beautiful.", "People live in more and more cities."], 1, "Ma'no bir xil, so'z va tuzilish boshqa."),
    mc("\"Children should learn to cook at school.\"", ["Schools ought to teach pupils how to prepare food.", "Children cook at school.", "Cooking is easy for children.", "Schools have good kitchens."], 0, "should = ought to, learn = teach."),
    mc("\"Many people cannot find work.\"", ["Many people don't like their jobs.", "Unemployment is widespread.", "Work is hard to do.", "People work too much."], 1, "cannot find work = unemployment."),
    mc("\"It is important to protect old buildings.\"", ["Old buildings are important people.", "Historic buildings need to be preserved.", "New buildings are bad.", "Buildings protect us."], 1, "protect = preserve, old = historic.")] },
  { id: "w-trend", s: "writing", t: "Task 1: o'zgarishni tasvirlash", d: "rose sharply, remained stable, a slight fall.", k: "quiz", spec: "language of trends for charts: verbs, adverbs, prepositions (rise by / to / from), noun phrases", q: [
    gap("Sales rose ___ 20% to 35%. (…dan)", "from", "from A to B."),
    gap("The number fell ___ 10 people, from 60 to 50.", "by", "by = farq."),
    mc("Juda tez ko'tarildi:", ["rose slightly", "rose sharply", "remained stable", "fell gradually"], 1, "sharply = keskin."),
    mc("O'zgarmadi:", ["fluctuated", "peaked", "remained stable", "dropped"], 2, "remain stable = barqaror qolmoq."),
    gap("There was a sharp ___ in prices: from £5 to £9. (ko'tarilish, ot)", "rise|increase", "a rise / an increase in.")] },
  { id: "w-reg", s: "writing", t: "Rasmiy yoki do'stona?", d: "Bir xil fikr, ikki xil ohang.", k: "quiz", spec: "register: choosing the formal or informal version for a letter", q: [
    mc("Rasmiy xatda \"I want to know\" o'rniga:", ["I'm dying to know", "I would like to enquire about", "Tell me", "What's up with"], 1, "Rasmiy so'rov."),
    mc("Do'stga xat boshi:", ["Dear Sir or Madam,", "To whom it may concern,", "Hi Tom,", "Yours faithfully,"], 2, "Ism bilan, sodda."),
    mc("\"Dear Mr Brown\" bilan boshlangan xat oxiri:", ["Love,", "Yours sincerely,", "Cheers,", "Bye!"], 1, "Ism ma'lum bo'lsa: Yours sincerely."),
    mc("Rasmiy yozuvda qaysi biri to'g'ri?", ["I can't come, sorry!", "Unfortunately, I will be unable to attend.", "No way I'm coming.", "Not coming, mate."], 1, "Qisqartma va jargon yo'q.")] },
  { id: "w-essay", s: "writing", t: "Insho va xat", d: "6 xil topshiriq, Artur tekshiradi.", k: "write" },
  // vocabulary
  { id: "v-due", s: "vocabulary", t: "Bugungi takror va o'yinlar", d: "Detektiv ishi, juftlik poygasi, lug'at.", k: "link", h: "sozlar" },
  { id: "v-col", s: "vocabulary", t: "Collocations: so'z juftliklari", d: "make a decision, heavy rain. Tabiiy nutq siri.", k: "quiz", spec: "common B1-B2 collocations with make, do, take, have, heavy, strong, highly etc.", q: [
    mc("___ a decision", ["do", "make", "take up", "give"], 1, "make a decision."), mc("___ progress", ["make", "do", "get", "have been"], 0, "make progress."), mc("___ rain", ["strong", "big", "heavy", "hard"], 2, "heavy rain, strong wind."), mc("___ attention to details", ["give", "make", "pay", "do"], 2, "pay attention to."), mc("___ a risk", ["take", "do", "make", "go"], 0, "take a risk."), mc("___ your best", ["make", "do", "give", "have"], 1, "do your best.")] },
  { id: "v-phr", s: "vocabulary", t: "Phrasal verbs", d: "Jonli suhbatda har daqiqada uchraydi.", k: "quiz", spec: "common phrasal verbs in short everyday sentences", q: [
    gap("I grew ___ in a small town.", "up", "grow up = ulg'aymoq."), gap("We've run ___ of milk. Can you buy some?", "out", "run out of = tugab qolmoq."), gap("Don't give ___! You're nearly there.", "up", "give up = taslim bo'lmoq."), gap("I'm looking ___ to the holidays.", "forward", "look forward to = intiqlik bilan kutmoq."), gap("The police are looking ___ the case.", "into", "look into = tekshirmoq."), gap("She turned ___ the job offer because the pay was low.", "down", "turn down = rad etmoq.")] },
  { id: "v-biz", s: "vocabulary", t: "Biznes va pul", d: "profit, invest, deadline, negotiate.", k: "quiz", spec: "business and money vocabulary in context", q: [
    mc("Income minus costs is called ___.", ["profit", "loss", "debt", "tax"], 0, "profit = foyda."), mc("The last day to finish a project:", ["headline", "deadline", "guideline", "lifeline"], 1, "deadline = oxirgi muddat."), mc("They ___ the price for an hour and finally agreed.", ["negotiated", "invested", "hired", "earned"], 0, "negotiate = kelishmoq."), mc("She ___ $5,000 in a start-up.", ["spent out", "invested", "borrowed", "owed"], 1, "invest in."), mc("A person who starts a business:", ["employee", "entrepreneur", "accountant", "customer"], 1, "en-tre-pre-NEUR.")] },
  { id: "v-crime", s: "vocabulary", t: "Jinoyat va detektiv", d: "suspect, evidence, witness, alibi.", k: "quiz", spec: "crime and detective vocabulary in tiny mystery sentences", q: [
    mc("A person who saw the crime:", ["suspect", "witness", "judge", "victim"], 1, "witness = guvoh."), mc("Fingerprints on the glass are ___.", ["evidence", "motive", "guilt", "jail"], 0, "evidence = dalil, sanalmaydi."), mc("The police ___ him outside the bank.", ["arrested", "sentenced", "robbed", "accused of"], 0, "arrest = hibsga olmoq."), mc("Money was his ___ for the crime.", ["witness", "motive", "trial", "scene"], 1, "motive = sabab, niyat."), mc("The jury found her not ___.", ["guilty", "crime", "innocent", "fault"], 0, "not guilty = aybsiz.")] },
  // grammar
  { id: "g-tense", s: "grammar", t: "Zamonlar: qaysi biri?", d: "Past Simple yoki Present Perfect va boshqalar.", k: "quiz", spec: "choosing tenses: past simple, present perfect, past continuous, past perfect, future forms", q: [
    gap("I ___ (never / be) to London.", "have never been|'ve never been", "Hayotiy tajriba: Present Perfect."), gap("She ___ (move) here in 2020.", "moved", "Aniq vaqt: Past Simple."), gap("When we arrived, the film ___ (already / start).", "had already started|'d already started", "Oldinroq bo'lgan: Past Perfect."), gap("How long ___ you ___ (know) him? (2 so'z)", "have known", "Hozirgacha davom etadi."), gap("Look at the clouds! It ___ (rain).", "is going to rain|'s going to rain", "Belgisi ko'rinib turibdi."), gap("At 8 last night I ___ (watch) a match.", "was watching", "Aniq paytda davom etayotgan ish.")] },
  { id: "g-art", s: "grammar", t: "a, an, the yoki hech narsa", d: "O'zbeklar uchun eng qiyin mavzu.", k: "quiz", spec: "articles a / an / the / no article (write 0)", q: [
    mc("I'm ___ student.", ["a", "an", "the", "–"], 0, "Birlikdagi kasb oldidan a."), mc("I love ___ music.", ["a", "the", "–", "an"], 2, "Umumiy ma'noda artiklsiz."), mc("Can you close ___ door?", ["a", "the", "–", "an"], 1, "Qaysi eshik ekani ma'lum."), mc("She has ___ interesting job.", ["a", "an", "the", "–"], 1, "Unli tovush oldidan an."), mc("He plays ___ guitar well.", ["a", "–", "the", "an"], 2, "Cholg'u bilan the."), mc("We had ___ breakfast at eight.", ["a", "the", "an", "–"], 3, "Ovqat nomlari artiklsiz.")] },
  { id: "g-cond", s: "grammar", t: "Shart gaplar: 0, 1, 2, 3", d: "If I had known, I would have told you.", k: "quiz", spec: "zero, first, second, third conditionals", q: [
    gap("If you heat ice, it ___ (melt).", "melts", "Doim to'g'ri: 0-tur."), gap("If it rains, we ___ (stay) at home.", "will stay|'ll stay", "Kelajak: 1-tur."), gap("If I ___ (have) more time, I would travel.", "had", "Xayoliy hozir: 2-tur."), gap("If she had left earlier, she ___ (catch) the train.", "would have caught|'d have caught", "O'tgan pushaymon: 3-tur."), gap("If I ___ (be) you, I would apologise.", "were|was", "If I were you.")] },
  { id: "g-prep", s: "grammar", t: "Predloglar", d: "depend on, good at, interested in.", k: "quiz", spec: "dependent prepositions after verbs and adjectives, and prepositions of time and place", q: [
    gap("It depends ___ the weather.", "on", "depend on."), gap("I'm interested ___ politics.", "in", "interested in."), gap("She's good ___ maths.", "at", "good at."), gap("We arrived ___ the airport late.", "at", "arrive at joy, arrive in shahar."), gap("He's afraid ___ dogs.", "of", "afraid of."), gap("I've been here ___ Monday.", "since", "since + boshlanish nuqtasi.")] },
  { id: "g-order", s: "grammar", t: "Savol va gap tartibi", d: "Where did you go? emas: Where you went?", k: "quiz", spec: "word order in direct questions, indirect questions and with adverbs", q: [
    mc("To'g'ri savol:", ["Where you went yesterday?", "Where did you go yesterday?", "Where did you went yesterday?", "Where yesterday did you go?"], 1, "did + asl fe'l."), mc("To'g'ri savol:", ["Can you tell me where is the station?", "Can you tell me where the station is?", "Can you tell me where does the station?", "Can you tell where station?"], 1, "Bilvosita savolda oddiy tartib."), mc("To'g'ri gap:", ["I always am late.", "Always I am late.", "I am always late.", "I am late always never."], 2, "be dan keyin, boshqa fe'ldan oldin."), mc("To'g'ri gap:", ["I like very much football.", "I very like football.", "I like football very much.", "Very much I like football."], 2, "very much oxirida."), mc("To'g'ri savol:", ["Who did call you?", "Who called you?", "Who you called you?", "Who calling you?"], 1, "Ega haqidagi savolda did yo'q.")] }
];
