// 122-day plan: Monday 28 December 2026 to Wednesday 28 April 2027.
// Week: t title, can what you can do by the end, v vocabulary theme, d seven days of [title, speaking question, grammar, writing task].
export const START = '2026-12-28', TOTAL = 122;
export const PHASES = [
  { from: 1, to: 5, t: 'Poydevor', goal: "Oddiy xatolarni yopish, tanish mavzuda 2 daqiqa to'xtamay gapirish" },
  { from: 6, to: 10, t: 'Erkinlik', goal: "Fikrni sabab va misol bilan himoya qilish, tez nutqni tushunish" },
  { from: 11, to: 15, t: 'Chuqurlik', goal: "Murakkab mavzular: biznes, jinoyat, siyosat. Akademik matn va insho" },
  { from: 16, to: 18, t: 'Tayyorgarlik', goal: "Vaqtga ishlash, to'liq sinovlar, chet eldagi hayotga moslashish" }
];
export const WEEKS = [
{ t:"O'zim va kunim", can:"O'zingiz, kuningiz va fikringiz haqida aniq gaplar tuzasiz", v:"everyday life and study", d:[] },
{ t:"Odamlar va odatlar", can:"Odamni, odatni va o'tmishni jonli qilib aytib berasiz", v:"personality, habits, first crime and business words", d:[
["Odamni tasvirlash","Tell me about a person who has influenced you a lot.","Relative clauses: who, which, that","Sizga ta'sir qilgan odam haqida 8 gap yozing."],
["Avval va hozir","How has your life changed in the last five years?","used to va Present Perfect","5 yil oldingi va hozirgi o'zingizni solishtiring."],
["Rejalar","What are you going to do this year to reach your goals?","going to, will, Present Continuous","Shu yilgi 3 ta maqsadingiz va qadamlaringizni yozing."],
["Birinchi jinoyat hikoyasi","Do you enjoy crime stories? Why do people like them?","Past Perfect: had + V3","G'oyib bo'lgan narsa haqida qisqa hikoya yozing."],
["Pul va ish","Would you rather have your own business or work for a company?","Second conditional: If I had…, I would…","O'z biznesingiz bo'lsa, nima qilardingiz? 8 gap."],
["Solishtirish","Is it better to live in a big city or a small town?","Comparatives: much better, not as … as","Ikki shaharni solishtiring, 8–10 gap."],
["Hafta sinovi","Og'zaki sinov: 5 ta savol","2-hafta takrori","Bu hafta nimani o'rgandingiz? 6 gap."]]},
{ t:"Shahar va sayohat", can:"Sayohatda har qanday vaziyatdan gaplashib chiqasiz", v:"travel, airports, accommodation, directions", d:[
["Aeroportda","What was the most difficult journey you have ever had?","Present Perfect va Past Simple","Eng qiyin safaringiz haqida yozing."],
["Mehmonxona va ijara","What is important to you when you choose a place to stay?","Muloyim so'rovlar: Could you, Would you mind","Ijaraga beruvchiga savollar bilan xat yozing."],
["Yo'l so'rash","How would you help a tourist who got lost in your city?","Imperatives va prepositions of movement","Uyingizdan markazgacha yo'lni tushuntiring."],
["Muammo va shikoyat","Tell me about a time when a service was bad.","too, enough, so, such","Yomon xizmat haqida shikoyat xati yozing."],
["Boshqa madaniyat","What surprises foreigners when they visit your country?","It is polite / rude to…, be used to","Mehmonga 6 ta maslahat yozing."],
["Orzudagi mamlakat","Which country would you like to study in, and why?","would like, prefer, would rather","Tanlagan mamlakatingiz haqida 10 gap."],
["Hafta sinovi","2 daqiqalik nutq: esda qolgan safar","3-hafta takrori","Safar hikoyasini qaytadan, xatosiz yozing."]]},
{ t:"Texnologiya va IT", can:"O'z sohangizni oddiy so'zlar bilan tushuntira olasiz", v:"software, artificial intelligence, internet safety", d:[
["Nima ustida ishlayapman","Explain what you study to someone who knows nothing about computers.","Relative clauses, defining things","Bitta IT atamani bolaga tushuntirgandek yozing."],
["Sun'iy intellekt","Will artificial intelligence take our jobs?","will, may, might, be likely to","AI va ish haqida 10 gap."],
["Ijtimoiy tarmoqlar","Is social media good or bad for young people?","Gerund va infinitive","Instagram odatingiz haqida rostini yozing."],
["Kiberjinoyat","How do criminals steal people's information online?","Passive: is stolen, was hacked","Do'stingizni firibgardan ogohlantiruvchi xat."],
["Startap g'oyasi","Describe an app that you would like to create.","First va second conditional","Ilovangiz uchun 1 daqiqalik taqdimot matni."],
["Onlayn yoki jonli","Do you communicate better online or face to face?","whereas, while, on the other hand","Ikki muloqot turini solishtiring."],
["Hafta sinovi","2 daqiqalik nutq: hayotimni o'zgartirgan texnologiya","4-hafta takrori","AI haqidagi matningizni yaxshilab qayta yozing."]]},
{ t:"Biznes asoslari", can:"Pul, savdo va ish haqida bemalol suhbat qurasiz", v:"business, money, start-ups", d:[
["Kompaniya qanday ishlaydi","Describe a company that you admire.","Present Simple Passive, by va with","Yoqtirgan kompaniyangiz haqida 10 gap."],
["Mijoz va savdo","What makes you buy one product and not another?","Quantifiers: a few, few, a little, little","Mahsulot reklamasini yozing."],
["Muzokara","How good are you at negotiating? Give an example.","Conditionals in negotiation: If you…, we can…","Narx kelishish suhbatini yozing."],
["Muvaffaqiyatsizlik","Tell me about a business or a plan that failed. Why did it fail?","should have, could have","Bir xatongiz va undan olgan saboq."],
["Ish suhbati","Tell me about yourself. Why should we hire you?","Present Perfect Continuous","Ishga xat: 120 so'z."],
["Statistika tili","What do you spend your money on each month?","Increase, fall, rise: tense and adverb","Oylik xarajatingizni raqamlar bilan tasvirlang."],
["1-oy tekshiruvi","To'liq og'zaki sinov, 12 daqiqa","1–5-hafta takrori","Birinchi kundagi matnni qayta yozing va solishtiring."]]},
{ t:"Jinoyat va qonun", can:"Voqeani batafsil hikoya qilib, dalil keltirasiz", v:"crime, police, court, evidence", d:[
["Detektiv hikoyasi","Describe a crime from a film or a book.","Narrative tenses together","Jinoyat hikoyasining boshini yozing, 150 so'z."],
["Gumondor","How can you tell when someone is lying?","must be, can't be, might be","Uch gumondordan qaysi biri aybdor? Isbotlang."],
["Sud zalida","Should criminals go to prison or do community service?","Reported speech: said, told, denied","Guvoh so'zlarini o'zlashtirma gapda yozing."],
["Firibgarlik","Have you or anyone you know ever been tricked?","Phrasal verbs: fall for, get away with","Firibgarlik haqida ogohlantiruvchi maqola."],
["Adolat","Is it ever right to break the law?","Third conditional: If he had…, he would have…","Fikr: qonunni buzish oqlanadimi?"],
["Xavfsiz shahar","What would make your city safer?","Causative: have something done","Hokimiyatga 3 ta taklif bilan xat."],
["Hafta sinovi","Detektiv o'yini: Arturga jinoyatni yeching","6-hafta takrori","Hikoyani tugating: kim, qanday, nega?"]]},
{ t:"Sport va salomatlik", can:"Maslahat berasiz, sabab va natijani bog'laysiz", v:"sport, health, body, motivation", d:[
["Sport hayotimda","What role does sport play in your life?","Present Perfect: for va since","Sport odatingiz haqida 10 gap."],
["Mashhur sportchi","Describe an athlete you respect.","Superlatives, one of the most…","Sportchi haqida qisqa biografiya."],
["Shifokorda","What do you do when you feel ill?","should, had better, ought to","Kasal do'stingizga maslahat xati."],
["Uyqu va stress","How do you deal with stress?","Cause and effect: lead to, result in","Stress sabablari va oqibatlari."],
["Pul va sport","Do footballers earn too much money?","Articles: a, the, zero article","Fikr inshosi: sportchi maoshi."],
["Iroda","Tell me about a time when you wanted to give up but didn't.","manage to, succeed in, give up","Qiyinchilikni yengganingiz haqida."],
["Hafta sinovi","2 daqiqalik nutq: muhim musobaqa","7-hafta takrori","Sportchi maoshi inshosini yaxshilang."]]},
{ t:"Ta'lim va universitet", can:"Nega o'qimoqchi ekaningizni ishonarli aytasiz", v:"university, applications, academic life", d:[
["Nega chet el","Why do you want to study abroad?","Purpose: to, in order to, so that","Motivatsion xatning birinchi abzasi."],
["Ma'ruza va seminar","What makes a good teacher?","Noun phrases, academic style","Ma'ruza qaydini Cornell usulida yozing."],
["Professorga xat","How do you write to a professor you have never met?","Formal va informal register","Professorga 100 so'zlik xat."],
["Guruh loyihasi","Do you prefer working alone or in a team?","Suggesting: Why don't we, What if we","Jamoadagi janjalni hal qilish suhbati."],
["Plagiat","Why do some students cheat?","Paraphrasing: synonyms, passive, word form","Bir abzasni o'z so'zingiz bilan qayta yozing."],
["Universitet suhbati","What will you bring to our university?","Strong verbs: achieved, led, improved","Suhbatdagi 5 savolga javob yozing."],
["Hafta sinovi","Universitet suhbati: to'liq mashq","8-hafta takrori","Motivatsion xat: to'liq birinchi nusxa."]]},
{ t:"Iqtisodiyot", can:"Raqam, tendensiya va sababni tushuntirasiz", v:"economics, prices, trade, work", d:[
["Narxlar nega oshadi","How have prices changed in your country?","Trends: has risen by, fell to","Bitta grafikni 150 so'zda tasvirlang."],
["Boylik va kambag'allik","Can money make people happy?","Concession: although, despite, even though","Fikr: pul va baxt."],
["Ish bozori","Which jobs will be important in twenty years?","Future Continuous va Future Perfect","Kelajakdagi ish kuningiz."],
["Global savdo","Is it better to buy local products?","Passive with reporting verbs: is said to","Ikki tomonni muhokama qiling."],
["Kripto va investitsiya","Would you invest in cryptocurrency?","Mixed conditionals","Do'stingizga investitsiya maslahati."],
["Davlat va soliq","What should the government spend more money on?","should be spent, needs to be","Byudjetning 3 ustuvor yo'nalishi."],
["2-oy tekshiruvi","To'liq og'zaki sinov, 14 daqiqa","6–9-hafta takrori","Grafik tasviri: 20 daqiqa, 150 so'z."]]},
{ t:"Siyosat va dunyo", can:"Bahsda xushmuomala qo'shilasiz va rad etasiz", v:"politics, diplomacy, international relations", d:[
["Yaxshi lider","What makes a good leader?","Emphasis: What matters most is…","Bir liderning kuchli va zaif tomoni."],
["Yangiliklar","How do you know if news is true?","Reporting verbs: claim, suggest, deny","Bir yangilikning xolis xulosasi."],
["Diplomatiya","How can two countries solve a conflict peacefully?","Modal verbs of obligation and advice","Ikki davlat orasidagi muloqot."],
["Xalqaro tashkilotlar","Do international organisations make a difference?","Relative clauses with commas","Bir tashkilot haqida 150 so'z."],
["Migratsiya","Why do people leave their country?","Cause: due to, owing to, because of","Sabablar va oqibatlar inshosi."],
["Yoshlar va siyosat","Should young people be interested in politics?","Agreeing and disagreeing politely","Fikr inshosi, 180 so'z."],
["Hafta sinovi","Artur bilan debat: qarshi tomonni himoya qiling","10-hafta takrori","Fikr inshosini 220 so'zga yetkazing."]]},
{ t:"Pul va psixologiya", can:"Odam nega shunday qilishini tahlil qilasiz", v:"psychology, decisions, marketing", d:[
["Qaror qabul qilish","Tell me about a difficult decision you made.","Inversion light: Not only … but also","Qiyin qaroringiz tahlili."],
["Reklama hiylasi","How does advertising influence us?","Participle clauses: Using colour, companies…","Bir reklamani tahlil qiling."],
["Odat kuchi","How do people build good habits?","Gerund as subject","30 kunlik odat rejangiz."],
["Qo'rquv","What are you afraid of, and how do you handle it?","Adjectives -ed va -ing, prepositions","Qo'rquvni yengish haqida."],
["Ta'sir va manipulyatsiya","How do scammers win people's trust?","Advanced passive: being told","Firibgar usullari haqida maqola."],
["Motivatsiya","What motivates you more, money or respect?","Cleft: It is … that …","Fikr inshosi, 200 so'z."],
["Hafta sinovi","2 daqiqalik nutq: hayotimni o'zgartirgan qaror","11-hafta takrori","Inshoni band mezoni bo'yicha tuzating."]]},
{ t:"Atrof-muhit va fan", can:"Jarayon va muammoni bosqichma-bosqich tushuntirasiz", v:"environment, energy, science", d:[
["Iqlim","What can one person do about climate change?","Quantity and nouns: amount, number","Muammo va yechim inshosi rejasi."],
["Jarayon","Explain how something is made, step by step.","Process passive and sequencing","Bir jarayonni 150 so'zda yozing."],
["Suv","Is water a serious problem in Central Asia?","Compound adjectives, precise nouns","Orol dengizi haqida 180 so'z."],
["Kosmos","Should we spend money on space exploration?","Hypotheses: Suppose, Imagine, Unless","Ikki tomon va xulosangiz."],
["Shahar transporti","How can cities reduce traffic?","Linking: as a result, therefore, thus","Muammo va yechim inshosi, 220 so'z."],
["Ilm va axloq","Are there things scientists should not do?","Hedging: tends to, appears to","Ehtiyotkor akademik abzas."],
["Hafta sinovi","2 daqiqalik nutq: muhim kashfiyot","12-hafta takrori","Inshoni 40 daqiqada qayta yozing."]]},
{ t:"Kino, kitob, madaniyat", can:"Asarni tahlil qilib, his-tuyg'uni aniq aytasiz", v:"film, literature, culture", d:[
["Film tahlili","Describe a film that made you think.","Dramatic present, reviewing language","Film taqrizi, 200 so'z."],
["Qahramon","Do you prefer heroes or villains?","Adjective order, strong adjectives","Qahramon portreti."],
["Hazil","What makes you laugh?","Idioms and understatement","Kulgili voqeani yozing."],
["An'ana","Which traditions should we keep?","Advanced relative clauses: whose, in which","Navro'zni ingliz do'stingizga tushuntiring."],
["Musiqa va his","How does music change your mood?","make / let / help + verb","Bir qo'shiq haqida."],
["Kitob","Which book would you recommend, and to whom?","Recommend + -ing, suggest that","Kitob tavsiyasi, 200 so'z."],
["3-oy tekshiruvi","To'liq sinov: gapirish va yozish","10–13-hafta takrori","Insho: 250 so'z, 40 daqiqa."]]},
{ t:"Bahs va ishontirish", can:"Tayyorgarliksiz 2–3 daqiqa mantiqli gapirasiz", v:"argument, rhetoric, abstract ideas", d:[
["Dalil tuzish","Should university education be free?","Structure: point, reason, example, link","Bitta mukammal abzas yozing."],
["Qarshi fikr","Is it wrong to eat meat?","Conceding: Admittedly, That said","Qarshi fikrga javob."],
["Texnologiya va erkinlik","Do we need privacy if we have nothing to hide?","Complex conditionals: provided that","Fikr inshosi, 250 so'z."],
["Nutq so'zlash","Give a one-minute speech that changes someone's mind.","Rhetoric: rule of three, contrast","1 daqiqalik nutq matni."],
["Avlodlar","Do parents and children understand each other?","Generalising: tend to, by and large","Sabab va yechim inshosi."],
["Muvaffaqiyat","What does success mean to you?","Abstract nouns: -ness, -ity, -ment","Fikr inshosi, 40 daqiqa."],
["Hafta sinovi","Artur bilan debat, 15 daqiqa","14-hafta takrori","Eng zaif inshoni qayta yozing."]]},
{ t:"Aniqlik va tabiiylik", can:"Kitobiy emas, tabiiy gapirasiz", v:"collocations, idioms, natural spoken English", d:[
["So'z birikmalari","Describe your perfect weekend in natural English.","Collocations: make, do, take, have","Matnda 10 ta birikma ishlating."],
["Ohang","Say one sentence in five different moods.","Sentence stress and contrast","Dialog yozib, urg'uni belgilang."],
["To'xtab qolmaslik","Talk for two minutes about something you know nothing about.","Fillers that sound natural","Notanish mavzuda 10 daqiqa erkin yozing."],
["Parafraz","Explain five words without saying them.","Paraphrase and word families","5 gapni 3 xil usulda yozing."],
["Tez nutq","How well do you understand fast English?","Weak forms and linking","Tez parchani diktant qiling."],
["Punktuatsiya","What small mistakes do you still make?","Commas, semicolons, sentence control","Eski inshoingizdagi har gapni tekshiring."],
["Hafta sinovi","Yozib olib solishtiring: 1-kun va bugun","15-hafta takrori","Taraqqiyotingiz haqida 200 so'z."]]},
{ t:"Chet elda birinchi hafta", can:"Yangi mamlakatda birinchi kunlarni ingliz tilida hal qilasiz", v:"living abroad, bureaucracy, friendships", d:[
["Chegara va hujjat","You are at passport control. Why are you here?","Short clear answers, question forms","Kerakli hujjatlar ro'yxatini yozing."],
["Bank va ijara","You want to rent a room. What do you ask?","Indirect questions","Ijara shartlari bo'yicha savollar."],
["Do'st orttirish","How do you start a conversation with a stranger?","Small talk: question tags","Yangi kursdoshga xabar."],
["Universitetdagi birinchi kun","What would you ask in your first seminar?","Asking for clarification","Seminar uchun 5 savol."],
["Sog'inch","How would you deal with homesickness?","Emotion vocabulary, advice","Kelajakdagi o'zingizga xat."],
["Muammo chiqsa","You have lost your phone and wallet abroad. What do you do?","Urgent and polite requests","Politsiyaga bayonot."],
["Hafta sinovi","Rol o'yini: chet eldagi bir kun","16-hafta takrori","Birinchi hafta rejangiz."]]},
{ t:"To'liq sinovlar", can:"Vaqt bosimida ham o'zingizni yo'qotmaysiz", v:"review of all themes", d:[
["Tinglash sinovi","Which accents are easy for you, and which are hard?","Xatolar daftari: 1-qism","Xatolaringiz sababini yozing."],
["O'qish sinovi","What do you do when you don't know a word?","Xatolar daftari: 2-qism","Matn xulosasi, 100 so'z."],
["Yozish sinovi","Which writing topic is hardest for you?","Tense and article check","Ikki topshiriq, 60 daqiqa."],
["Gapirish sinovi","Full speaking test with Arthur","Fluency repair phrases","Transkriptdagi xatolarni tuzating."],
["Zaif joy","Teach Arthur the grammar point you find hardest.","Eng ko'p takrorlangan 3 xato","Qoidani o'z so'zingiz bilan tushuntiring."],
["To'liq sinov","Full mock test day","Vaqt taqsimoti","Sinovdan keyin tahlil."],
["Dam va tahlil","What are you most proud of since December?","Yangi mavzu yo'q","4 oylik yo'lingiz haqida 200 so'z."]]},
{ t:"Marra", can:"Daraja testini qayta topshirib, keyingi qadamni belgilaysiz", v:"favourite words from the whole course", d:[
["Yengil takror","What advice would you give to yourself in December?","Sevimli iboralar","Dekabrdagi o'zingizga xat."],
["Yakuniy test","Full speaking test with Arthur","Yakuniy tekshiruv","Ikki topshiriq, 60 daqiqa."],
["Bayram va keyingi reja","Where will you be one year from now?","Future forms review","Keyingi 6 oy rejasi."]]}
];
// Films in viewing order. m = minutes for one sitting; each film is spread over the film evenings that follow.
// One film a week, chosen for the topic of that week, watched in three parts.
export const FILMS = [
 {t:"The Pursuit of Happyness",y:2006,k:"biznes va iroda",n:3,why:"Oddiy kundalik gaplar bilan boshlanadi: ish, pul, oila."},
 {t:"Forrest Gump",y:1994,k:"hayot hikoyasi",n:3,why:"Qahramon sekin va aniq gapiradi, o'tgan zamon mashqi uchun juda qulay."},
 {t:"The Terminal",y:2004,k:"sayohat",n:3,why:"Ingliz tilini bilmay aeroportda qolgan odam. Siz bilan birga til o'rganadi."},
 {t:"The Social Network",y:2010,k:"IT va biznes",n:3,why:"Facebook tarixi. Nutq tez, subtitr bilan ko'ring."},
 {t:"The Founder",y:2016,k:"biznes",n:3,why:"McDonald's qanday kattalashgani, muzokara tili."},
 {t:"Catch Me If You Can",y:2002,k:"kriminal",n:3,why:"Firibgarlik haqida haqiqiy voqeaga asoslangan, dialoglari oson."},
 {t:"Moneyball",y:2011,k:"sport",n:3,why:"Sportda raqamlar va qarorlar."},
 {t:"Good Will Hunting",y:1997,k:"universitet",n:3,why:"Iqtidor, ustoz va tanlov. Ba'zi so'zlari qo'pol."},
 {t:"The Big Short",y:2015,k:"iqtisod",n:3,why:"2008-yil inqirozi, iqtisodiy so'zlar ko'p. Ba'zi sahnalari kattalar uchun."},
 {t:"Darkest Hour",y:2017,k:"siyosat",n:3,why:"Cherchill va nutq kuchi. Mashhur nutqlarni aslidan eshitasiz."},
 {t:"Ocean's Eleven",y:2001,k:"reja va psixologiya",n:3,why:"Reja, jamoa va hazil, so'zlashuv tili boy."},
 {t:"The Boy Who Harnessed the Wind",y:2019,k:"fan va tabiat",n:3,why:"Qurg'oqchilik, suv va ixtiro. Haqiqiy voqea."},
 {t:"Knives Out",y:2019,k:"detektiv",n:3,why:"Klassik detektiv, gumondorlarni o'zingiz topasiz."},
 {t:"12 Angry Men",y:1957,k:"bahs",n:3,why:"Butun film bahs: dalil keltirishni o'rgatadi."},
 {t:"The King's Speech",y:2010,k:"nutq",n:3,why:"Gapirish qo'rquvini yengish haqida, britancha talaffuz."},
 {t:"Brooklyn",y:2015,k:"chet elda hayot",n:3,why:"Boshqa mamlakatga yolg'iz ko'chgan qiz: sog'inch va yangi hayot."},
 {t:"The Imitation Game",y:2014,k:"tarix va IT",n:3,why:"Alan Turing haqida, britancha talaffuz."},
 {t:"Hidden Figures",y:2016,k:"g'alaba",n:3,why:"NASA'dagi uch ayol: bilim va qat'iyat haqida."}
];
// Only lines with a traceable source.
export const QUOTES = [
["The limits of my language mean the limits of my world.","Ludwig Wittgenstein","Tractatus, 1921","Tilimning chegarasi dunyoyimning chegarasidir."],
["The only thing we have to fear is fear itself.","Franklin D. Roosevelt","1933-yilgi nutq","Qo'rqishimiz kerak bo'lgan yagona narsa qo'rquvning o'zi."],
["Your time is limited, so don't waste it living someone else's life.","Steve Jobs","Stanford, 2005","Vaqtingiz cheklangan, uni birovning hayotini yashashga sarflamang."],
["Talk is cheap. Show me the code.","Linus Torvalds","Linux pochta ro'yxati, 2000","Gap oson. Menga kodni ko'rsat."],
["We can only see a short distance ahead, but we can see plenty there that needs to be done.","Alan Turing","1950-yilgi maqola","Uzoqni ko'ra olmaymiz, lekin qilinadigan ish ko'pligini ko'ryapmiz."],
["When you have eliminated the impossible, whatever remains, however improbable, must be the truth.","Arthur Conan Doyle","The Sign of the Four","Imkonsizini chiqarib tashlasangiz, qolgani haqiqatdir."],
["Price is what you pay. Value is what you get.","Warren Buffett","2008-yilgi xat (Ben Graham'dan)","Narx to'laganingiz, qiymat olganingiz."],
["Nothing great was ever achieved without enthusiasm.","Ralph Waldo Emerson","Circles, 1841","Ishtiyoqsiz hech bir buyuk ish qilinmagan."],
["One child, one teacher, one book and one pen can change the world.","Malala Yousafzai","BMT, 2013","Bir bola, bir ustoz, bir kitob va bir qalam dunyoni o'zgartira oladi."],
["Simplicity is prerequisite for reliability.","Edsger W. Dijkstra","EWD498, 1975","Ishonchlilikning sharti oddiylik."],
["If you can dream, and not make dreams your master…","Rudyard Kipling","If, 1910","Orzu qila olsang-u, orzuga qul bo'lmasang…"],
["I learned that courage was not the absence of fear, but the triumph over it.","Nelson Mandela","Long Walk to Freedom, 1994","Jasorat qo'rquv yo'qligi emas, uni yengish ekanini angladim."],
["Two roads diverged in a wood, and I, I took the one less traveled by.","Robert Frost","The Road Not Taken, 1916","O'rmonda yo'l ikkiga ajraldi, men kam yurilganini tanladim."],
["We know what we are, but know not what we may be.","William Shakespeare","Hamlet","Kimligimizni bilamiz, kim bo'la olishimizni esa bilmaymiz."]
];
// University orientation, one step a week.
export const UNI = [
["Yo'nalish tanlash","3 mamlakat va 6 dasturni yozing: IT, iqtisod yoki xalqaro munosabatlar."],
["Talablarni o'qish","Har dasturning ingliz tili talabi va muddatini rasmiy sahifasidan jadvalga ko'chiring."],
["Reyting nima deydi","QS va THE reytinglari nimani o'lchashini o'qing, bitta dasturni ikkalasida solishtiring."],
["Stipendiyalar","El-yurt umidi, DAAD, Erasmus Mundus, Stipendium Hungaricum va GKS shartlarini ko'ring."],
["Hujjatlar ro'yxati","Transkript, diplom, pasport, tavsiyanoma: qaysi biri tarjima talab qiladi?"],
["CV","Bir betlik inglizcha CV yozing: loyihalar, raqamlar, havolalar."],
["Portfolio","GitHub'dagi eng yaxshi loyihaga inglizcha README yozing."],
["Motivatsion xat, 1","Hikoyangiz: nima sizni shu sohaga olib keldi?"],
["Motivatsion xat, 2","Nega aynan shu universitet? Ikki aniq fan yoki professorni toping."],
["Tavsiyanoma","Kimdan so'raysiz? Inglizcha iltimos xatini yozing."],
["Ma'ruza madaniyati","Seminar, office hours, credit, deadline, plagiarism so'zlarini gapda ishlating."],
["Ko'chirmakashlik qoidalari","Iqtibos va manba ko'rsatishning APA uslubida 3 misol yozing."],
["Yashash xarajati","Bir shahar uchun oylik byudjet tuzing: ijara, ovqat, transport, sug'urta."],
["Suhbat","5 savolga kamera oldida javob bering va qayta ko'ring."],
["Talabalar hayoti","Universitetning talabalar videosini toping, 5 yangi so'z yozing."],
["Viza va yo'l","Viza bosqichlarini elchixona saytidan o'qib, vaqt jadvalini chizing."],
["Ariza paketi","Barcha hujjatni bitta papkaga yig'ib, kamchiligini belgilang."],
["Keyingi qadam","IELTS sanasini va birinchi ariza muddatini tanlang."]
];
// Paper tasks rotate by weekday.
export const PAPER = [
["So'z xaritasi","Bugungi 8 so'zni qog'ozga yozing. Har biriga kichik rasm chizing va chiziqlar bilan bitta hikoyaga ulang."],
["Diktant","Bugungi audiodan 5 gapni to'xtatib-to'xtatib qo'lda yozing, keyin matn bilan solishtiring."],
["Yopiq daftar","Kechagi 8 so'zning o'zbekchasini yozing. Inglizchasini xotiradan to'ldiring."],
["Bitta betlik qoida","Bugungi qoidani bitta betga joylang: sxema, 3 misol, o'zingizning xatongiz."],
["Qo'lda insho rejasi","Yozish mavzusiga reja chizing: fikr, 2 sabab, 2 misol, xulosa. Faqat kalit so'zlar."],
["Kitob o'qish","Telefonni boshqa xonaga qo'ying. 15 daqiqa inglizcha kitob o'qing, 5 yangi so'z yozing."],
["Xatolar daftari","Hafta xatolarini ko'chiring: chapda xato, o'ngda to'g'ri variant, pastda sababi."]
];
export const BOOKS = [
["Sherlock Holmes Short Stories","Oxford Bookworms, 2-daraja","1–4-hafta"],["The Client, John Grisham","Penguin Readers, 4-daraja","5–8-hafta"],["Animal Farm, George Orwell","asl matn","9–12-hafta"],["Rich Dad Poor Dad, Robert Kiyosaki","asl matn","13–18-hafta"]];
