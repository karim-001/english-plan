// دروس الجرامر: كل درس فيه شرح + تمرين
// ex(en, ar) = مثال، tbl(rows) = جدول، note = ملاحظة
const ex = (en, ar) => `<div class="ex"><span class="en" dir="ltr">${en}</span><button class="say mini" data-say="${en.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}" aria-label="اسمع">${SPEAKER}</button><span class="ar">${ar}</span></div>`;
const tbl = (head, rows) => `<table class="g-table"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const note = t => `<div class="note">${t}</div>`;
const wrong = (bad, good) => `<div class="fix"><span class="bad">${UI.x}<s dir="ltr">${bad}</s></span><span class="good">${UI.check}<bdi dir="ltr">${good}</bdi></span></div>`;
const L = t => `<span dir="ltr" class="en-i">${t}</span>`;

const GRAMMAR = [
  {
    id: 'g1', title: 'الضماير', en: 'Pronouns',
    body: () => `
<p>الضمير هو الكلمة اللي بتستخدمها بدل الاسم. دي أول حاجة لازم تحفظها لأن كل جملة بتبدأ بيها تقريباً.</p>
${tbl(['الضمير', 'معناه', 'الملكية', 'معناها'], [
  [L('I'), 'أنا', L('my'), 'بتاعي'],
  [L('you'), 'إنت / إنتي / إنتوا', L('your'), 'بتاعك / بتاعكم'],
  [L('he'), 'هو (ولد/راجل)', L('his'), 'بتاعه'],
  [L('she'), 'هي (بنت/ست)', L('her'), 'بتاعها'],
  [L('it'), 'هو / هي (لغير العاقل)', L('its'), 'بتاعه / بتاعها'],
  [L('we'), 'إحنا', L('our'), 'بتاعنا'],
  [L('they'), 'هم', L('their'), 'بتاعهم'],
])}
${ex('I am Karim.', 'أنا كريم.')}
${ex('She is my sister.', 'هي أختي.')}
${ex('This is our car.', 'دي عربيتنا.')}
${ex('The cat is small. It is cute.', 'القطة صغيرة. هي لطيفة.')}
${note(`${L('I')} بتتكتب بحرف كبير دايماً، حتى في نص الجملة. و ${L('it')} للحاجات والحيوانات مش للناس.`)}
`,
    quiz: [
      { q: '___ am a developer.', o: ['I', 'He', 'They'], a: 0, why: 'I = أنا، وبييجي معاها am.' },
      { q: 'Mona is my friend. ___ is a teacher.', o: ['He', 'She', 'It'], a: 1, why: 'منى بنت → she.' },
      { q: 'The phone is new. ___ is fast.', o: ['He', 'She', 'It'], a: 2, why: 'التليفون حاجة مش شخص → it.' },
      { q: 'This is ___ house. (بيتنا)', o: ['we', 'our', 'us'], a: 1, why: 'الملكية بتاعة we هي our.' },
      { q: 'Ahmed and Ali are here. ___ are friends.', o: ['We', 'They', 'He'], a: 1, why: 'اتنين غيري → they.' },
      { q: 'Sara loves ___ job. (شغلها)', o: ['his', 'her', 'their'], a: 1, why: 'سارة بنت → her.' },
    ],
  },
  {
    id: 'g2', title: 'am / is / are (الحاضر)', en: 'Verb to be — present',
    body: () => `
<p>في العربي بنقول «أنا مهندس» من غير فعل. في الإنجليزي لازم فعل في النص: ${L('am / is / are')} ومعناهم «يكون».</p>
${tbl(['الضمير', 'الفعل', 'مثال'], [
  [L('I'), L('am'), L('I am a developer.')],
  [L('He / She / It'), L('is'), L('She is a teacher.')],
  [L('You / We / They'), L('are'), L('They are engineers.')],
])}
${ex('I am tired.', 'أنا تعبان.')}
${ex('The meeting is at 10.', 'الاجتماع الساعة 10.')}
${ex('We are ready.', 'إحنا جاهزين.')}
${note(`لو الفاعل أكتر من واحد (حتى لو اسمين) نستخدم ${L('are')}.`)}
${wrong('My wife and I am happy.', 'My wife and I are happy.')}
${wrong('She are a doctor.', 'She is a doctor.')}
`,
    quiz: [
      { q: 'She ___ a teacher.', o: ['am', 'is', 'are'], a: 1, why: 'she → is.' },
      { q: 'They ___ engineers.', o: ['am', 'is', 'are'], a: 2, why: 'they → are.' },
      { q: 'I ___ at home.', o: ['am', 'is', 'are'], a: 0, why: 'I → am دايماً.' },
      { q: 'My wife and I ___ happy.', o: ['am', 'is', 'are'], a: 2, why: 'اتنين = are، حتى لو فيهم I.' },
      { q: 'The data ___ ready.', o: ['am', 'is', 'are'], a: 1, why: 'the data هنا حاجة واحدة → is.' },
      { q: 'You ___ my best friend.', o: ['am', 'is', 'are'], a: 2, why: 'you → are دايماً.' },
      { q: 'The report ___ on the table.', o: ['am', 'is', 'are'], a: 1, why: 'التقرير = it → is.' },
    ],
  },
  {
    id: 'g3', title: 'النفي والاختصارات', en: 'Negative & short forms',
    body: () => `
<p>عشان تنفي، حط ${L('not')} بعد ${L('am / is / are')}. وفي الكلام بنختصر.</p>
${tbl(['كامل', 'مختصر', 'النفي', 'النفي مختصر'], [
  [L('I am'), L("I'm"), L('I am not'), L("I'm not")],
  [L('He is'), L("He's"), L('He is not'), L("He isn't / He's not")],
  [L('She is'), L("She's"), L('She is not'), L("She isn't / She's not")],
  [L('It is'), L("It's"), L('It is not'), L("It isn't / It's not")],
  [L('We are'), L("We're"), L('We are not'), L("We aren't / We're not")],
  [L('They are'), L("They're"), L('They are not'), L("They aren't / They're not")],
])}
${ex("I'm not ready.", 'أنا مش جاهز.')}
${ex("It isn't my phone.", 'ده مش تليفوني.')}
${note(`مفيش ${L("hesn't")} ولا ${L("shesn't")} ولا ${L("itsn't")} ولا ${L("I amn't")}. والاختصار ${L("'s")} هو نفسه ${L('is')}، فمينفعش تكتب الاتنين.`)}
${wrong("He's is a doctor.", "He's a doctor.")}
${wrong("I amn't tired.", "I'm not tired.")}
`,
    quiz: [
      { q: 'I ___ tired. (نفي مختصر)', o: ["amn't", "'m not", "isn't"], a: 1, why: "I'm not هو الشكل الوحيد." },
      { q: 'Choose the correct sentence:', o: ["He's is a doctor.", "He's a doctor.", "Hes a doctor."], a: 1, why: "'s = is، فمش محتاجين is تاني." },
      { q: 'They ___ at work. (مش في الشغل)', o: ["aren't", "isn't", "amn't"], a: 0, why: "they → are → aren't." },
      { q: 'She ___ my sister. (مش أختي)', o: ["shesn't", "isn't", "aren't"], a: 1, why: "she → is → isn't." },
      { q: "___ a good idea. (It is مختصرة)", o: ["Its", "It's", "Itsn't"], a: 1, why: "It is = It's بالأبوستروف." },
      { q: "We ___ late.", o: ["'re not", "'s not", "'m not"], a: 0, why: "we → are → we're not." },
    ],
  },
  {
    id: 'g4', title: 'السؤال بـ am / is / are', en: 'Yes/No questions',
    body: () => `
<p>عشان تعمل سؤال: اقلب الترتيب وحط ${L('am / is / are')} قبل الفاعل، وحط علامة استفهام في الآخر.</p>
${tbl(['جملة عادية', 'سؤال'], [
  [L('She is a teacher.'), L('Is she a teacher?')],
  [L('They are engineers.'), L('Are they engineers?')],
  [L('You are ready.'), L('Are you ready?')],
  [L('I am late.'), L('Am I late?')],
])}
<p>الرد القصير:</p>
${ex('Is he at work? — Yes, he is.', 'هو في الشغل؟ — أيوه.')}
${ex("Are you tired? — No, I'm not.", 'إنت تعبان؟ — لأ.')}
${note(`الاختصار مش بيتستخدم في بداية السؤال ولا في آخر الرد بـ Yes: نقول ${L('Yes, she is.')} مش ${L("Yes, she's.")}`)}
`,
    quiz: [
      { q: 'Make a question: She is a teacher.', o: ['She is a teacher?', 'Is she a teacher?', 'Is a teacher she?'], a: 1, why: 'is قبل الفاعل.' },
      { q: '___ you ready?', o: ['Is', 'Am', 'Are'], a: 2, why: 'you → are.' },
      { q: '___ the meeting today?', o: ['Is', 'Are', 'Am'], a: 0, why: 'the meeting = it → is.' },
      { q: 'Is he your manager? — Yes, ___', o: ["he's.", 'he is.', 'he are.'], a: 1, why: "مفيش اختصار في آخر الرد بـ Yes." },
      { q: 'Are they at home? — No, ___', o: ["they aren't.", "they isn't.", "they not."], a: 0, why: "they → aren't." },
      { q: '___ I late?', o: ['Is', 'Am', 'Are'], a: 1, why: 'I → am.' },
    ],
  },
  {
    id: 'g5', title: 'was / were (الماضي)', en: 'Verb to be — past',
    body: () => `
<p>${L('was / were')} هما ماضي ${L('am / is / are')}، ومعناهم «كان / كانوا».</p>
${tbl(['الضمير', 'الفعل', 'مثال'], [
  [L('I / He / She / It'), L('was'), L('He was tired yesterday.')],
  [L('You / We / They'), L('were'), L('We were at home.')],
])}
${ex('I was at work yesterday.', 'كنت في الشغل إمبارح.')}
${ex('Where were you?', 'كنت فين؟')}
${ex("It wasn't easy.", 'ماكانش سهل.')}
${ex('Were they at the meeting?', 'هم كانوا في الاجتماع؟')}
${note(`خد بالك: ${L('were')} (كانوا) غير ${L('where')} (فين). بيتنطقوا قريب من بعض بس معناهم مختلف.`)}
${wrong('We was at work.', 'We were at work.')}
`,
    quiz: [
      { q: 'He ___ tired yesterday.', o: ['was', 'were', 'is'], a: 0, why: 'he في الماضي → was.' },
      { q: 'We ___ at home last night.', o: ['was', 'were', 'are'], a: 1, why: 'we في الماضي → were.' },
      { q: '___ were you? (كنت فين؟)', o: ['Were', 'Where', 'Was'], a: 1, why: 'where = فين.' },
      { q: 'I ___ at the office yesterday.', o: ['were', 'was', 'am'], a: 1, why: 'I في الماضي → was.' },
      { q: 'The meeting ___ long. (ماكانش)', o: ["wasn't", "weren't", "isn't"], a: 0, why: "the meeting = it → wasn't." },
      { q: '___ they at the party?', o: ['Was', 'Were', 'Where'], a: 1, why: 'سؤال عن they في الماضي → Were.' },
    ],
  },
  {
    id: 'g6', title: 'a / an / the والجمع', en: 'Articles & plurals',
    body: () => `
<p>${L('a / an')} = واحد (أي واحد). ${L('the')} = الـ (حاجة معروفة).</p>
${tbl(['القاعدة', 'مثال'], [
  ['a قبل الكلمة اللي بتبدأ بصوت ساكن', L('a car, a book, a user')],
  ['an قبل الكلمة اللي بتبدأ بصوت حرف متحرك (a e i o u)', L('an apple, an email, an hour')],
  ['the لما الحاجة معروفة أو اتكلمنا عنها', L('the report, the sun')],
])}
${ex('I have a car. The car is red.', 'عندي عربية. العربية حمرا.')}
${ex('She is an engineer.', 'هي مهندسة.')}
<p><b>الجمع:</b> غالباً بنزود ${L('s')} أو ${L('es')}:</p>
${tbl(['مفرد', 'جمع'], [
  [L('book'), L('books')], [L('box'), L('boxes')], [L('city'), L('cities')],
  [L('man'), L('men')], [L('woman'), L('women')], [L('child'), L('children')], [L('person'), L('people')],
])}
${note(`في العربي بنقول «هو مهندس» من غير أداة، بس في الإنجليزي لازم ${L('a / an')}: ${L('He is an engineer.')}`)}
`,
    quiz: [
      { q: 'She is ___ engineer.', o: ['a', 'an', 'the'], a: 1, why: 'engineer بتبدأ بصوت متحرك → an.' },
      { q: 'I need ___ new laptop.', o: ['a', 'an', '—'], a: 0, why: 'new بتبدأ بصوت ساكن → a.' },
      { q: 'Wait ___ hour.', o: ['a', 'an', 'the'], a: 1, why: 'الـ h في hour ساكتة، فالصوت بيبدأ بـ "آ" → an.' },
      { q: 'I have a dog. ___ dog is small.', o: ['A', 'An', 'The'], a: 2, why: 'الكلب اتذكر قبل كده، فبقى معروف → the.' },
      { q: 'Plural of child:', o: ['childs', 'children', 'childes'], a: 1, why: 'جمع شاذ: children.' },
      { q: 'Plural of city:', o: ['citys', 'cities', 'cityes'], a: 1, why: 'ساكن + y → ies.' },
      { q: 'He is ___ doctor.', o: ['—', 'a', 'an'], a: 1, why: 'لازم أداة قبل المهنة.' },
    ],
  },
  {
    id: 'g7', title: 'this / that / these / those', en: 'Demonstratives',
    body: () => `
${tbl(['', 'قريب', 'بعيد'], [
  ['مفرد', `${L('this')} — ده / دي`, `${L('that')} — ده / دي (هناك)`],
  ['جمع', `${L('these')} — دول`, `${L('those')} — دول (هناك)`],
])}
${ex('This is my phone.', 'ده تليفوني.')}
${ex('That building is old.', 'المبنى اللي هناك ده قديم.')}
${ex('These files are new.', 'الملفات دي جديدة.')}
${ex('Those people are my friends.', 'الناس اللي هناك دول صحابي.')}
${note(`مع ${L('these / those')} الفعل ${L('are')} والاسم جمع.`)}
${wrong('These file is new.', 'These files are new.')}
`,
    quiz: [
      { q: '___ is my laptop. (قريب، مفرد)', o: ['This', 'These', 'Those'], a: 0, why: 'قريب ومفرد → this.' },
      { q: '___ are my keys. (قريب، جمع)', o: ['This', 'These', 'That'], a: 1, why: 'قريب وجمع → these.' },
      { q: 'Look at ___ car over there!', o: ['this', 'that', 'these'], a: 1, why: 'بعيد ومفرد → that.' },
      { q: 'Those ___ my colleagues.', o: ['is', 'are', 'am'], a: 1, why: 'those جمع → are.' },
      { q: 'Choose the correct sentence:', o: ['These report is ready.', 'These reports are ready.', 'This reports are ready.'], a: 1, why: 'these + اسم جمع + are.' },
    ],
  },
  {
    id: 'g8', title: 'have / has (عنده)', en: 'have / has',
    body: () => `
<p>${L('have / has')} = عنده / يملك.</p>
${tbl(['الضمير', 'الفعل'], [
  [L('I / You / We / They'), L('have')],
  [L('He / She / It'), L('has')],
])}
${ex('I have a meeting at 3.', 'عندي اجتماع الساعة 3.')}
${ex('She has two kids.', 'عندها طفلين.')}
${ex("We don't have time.", 'معندناش وقت.')}
${ex('Does he have a car?', 'هو عنده عربية؟')}
${note(`في النفي والسؤال بنرجع لـ ${L('have')} حتى مع he/she: ${L("He doesn't have")} مش ${L("He doesn't has")}.`)}
${wrong("She doesn't has a car.", "She doesn't have a car.")}
`,
    quiz: [
      { q: 'She ___ a new phone.', o: ['have', 'has', 'is'], a: 1, why: 'she → has.' },
      { q: 'We ___ a problem.', o: ['have', 'has', 'are'], a: 0, why: 'we → have.' },
      { q: "He doesn't ___ time.", o: ['has', 'have', 'having'], a: 1, why: 'بعد does/doesn\'t الفعل بيرجع لأصله: have.' },
      { q: '___ you have a pen?', o: ['Do', 'Does', 'Are'], a: 0, why: 'سؤال بـ you → Do.' },
      { q: 'The company ___ 50 employees.', o: ['have', 'has', 'are'], a: 1, why: 'the company = it → has.' },
    ],
  },
  {
    id: 'g9', title: 'المضارع البسيط', en: 'Present simple',
    body: () => `
<p>بنستخدمه للعادات والحاجات اللي بتحصل دايماً أو بشكل متكرر: «أنا بشتغل كل يوم».</p>
${tbl(['الضمير', 'الفعل', 'مثال'], [
  [L('I / You / We / They'), 'الفعل زي ما هو', L('I work every day.')],
  [L('He / She / It'), 'الفعل + s', L('She works from home.')],
])}
${tbl(['القاعدة', 'مثال'], [
  ['أغلب الأفعال + s', L('work → works, play → plays')],
  ['آخرها s, sh, ch, x, o + es', L('watch → watches, go → goes, do → does')],
  ['ساكن + y → ies', L('study → studies')],
  ['شاذ', L('have → has')],
])}
${ex('I drink coffee every morning.', 'أنا بشرب قهوة كل صبح.')}
${ex('He goes to the gym on Monday.', 'هو بيروح الجيم يوم الاتنين.')}
${ex('The shop opens at 9.', 'المحل بيفتح الساعة 9.')}
${note(`كلمات بتيجي معاه كتير: ${L('always, usually, often, sometimes, never, every day')}.`)}
`,
    quiz: [
      { q: 'She ___ in a bank.', o: ['work', 'works', 'working'], a: 1, why: 'she → الفعل + s.' },
      { q: 'I ___ tea every morning.', o: ['drink', 'drinks', 'drinking'], a: 0, why: 'I → الفعل زي ما هو.' },
      { q: 'He ___ to work by bus.', o: ['go', 'gos', 'goes'], a: 2, why: 'go آخرها o → goes.' },
      { q: 'My brother ___ English.', o: ['study', 'studys', 'studies'], a: 2, why: 'ساكن + y → ies.' },
      { q: 'They ___ football on Friday.', o: ['play', 'plays', 'playing'], a: 0, why: 'they → من غير s.' },
      { q: 'The meeting ___ at 10.', o: ['start', 'starts', 'is start'], a: 1, why: 'the meeting = it → starts.' },
    ],
  },
  {
    id: 'g10', title: "النفي والسؤال: do / does", en: 'Present simple: negative & questions',
    body: () => `
<p>في المضارع البسيط بنستخدم ${L('do / does')} عشان ننفي أو نسأل، والفعل الأساسي بيرجع لأصله (من غير s).</p>
${tbl(['', 'I / you / we / they', 'he / she / it'], [
  ['نفي', L("I don't work."), L("She doesn't work.")],
  ['سؤال', L('Do you work?'), L('Does she work?')],
  ['رد', L('Yes, I do. / No, I don\'t.'), L("Yes, she does. / No, she doesn't.")],
])}
${ex("I don't like coffee.", 'أنا مش بحب القهوة.')}
${ex("He doesn't speak French.", 'هو مش بيتكلم فرنساوي.')}
${ex('Do you understand?', 'إنت فاهم؟')}
${ex('Does it work?', 'هو شغال؟')}
${wrong("She doesn't works.", "She doesn't work.")}
${wrong('Does he likes it?', 'Does he like it?')}
`,
    quiz: [
      { q: 'I ___ like fish.', o: ["don't", "doesn't", "not"], a: 0, why: "I → don't." },
      { q: "She doesn't ___ meat.", o: ['eats', 'eat', 'eating'], a: 1, why: 'بعد doesn\'t الفعل من غير s.' },
      { q: '___ he work here?', o: ['Do', 'Does', 'Is'], a: 1, why: 'he → Does.' },
      { q: '___ you speak English?', o: ['Do', 'Does', 'Are'], a: 0, why: 'you → Do.' },
      { q: 'Does it work? — No, it ___', o: ["don't.", "doesn't.", "isn't."], a: 1, why: "it → doesn't." },
      { q: 'Choose the correct sentence:', o: ['Does she likes tea?', 'Does she like tea?', 'Do she like tea?'], a: 1, why: 'Does + she + like (من غير s).' },
    ],
  },
  {
    id: 'g11', title: 'المضارع المستمر (بيعمل دلوقتي)', en: 'Present continuous',
    body: () => `
<p>بنستخدمه لحاجة بتحصل دلوقتي حالاً: ${L('am / is / are + الفعل + ing')}.</p>
${ex("I'm working now.", 'أنا بشتغل دلوقتي.')}
${ex('She is talking on the phone.', 'هي بتتكلم في التليفون.')}
${ex('We are waiting for the data.', 'إحنا مستنيين الداتا.')}
${ex("He isn't listening.", 'هو مش مركز / مش سامع.')}
${ex('Are you coming?', 'إنت جاي؟')}
${tbl(['القاعدة', 'مثال'], [
  ['أغلب الأفعال + ing', L('work → working')],
  ['آخرها e: شيل الـ e', L('write → writing, come → coming')],
  ['ساكن قصير بعد متحرك: كرر الحرف', L('run → running, sit → sitting')],
])}
${note(`الفرق: ${L('I work in a bank')} (ده شغلي عموماً) — ${L("I'm working now")} (دلوقتي حالاً).`)}
`,
    quiz: [
      { q: 'I ___ working now.', o: ['am', 'is', 'do'], a: 0, why: 'I → am + ing.' },
      { q: 'She is ___ an email.', o: ['write', 'writing', 'writeing'], a: 1, why: 'write → writing (شيل الـ e).' },
      { q: 'They ___ watching TV.', o: ['is', 'are', 'do'], a: 1, why: 'they → are.' },
      { q: 'Look! The kids are ___.', o: ['runing', 'running', 'run'], a: 1, why: 'run → running (نكرر الـ n).' },
      { q: 'Choose: (أنا بشتغل كل يوم)', o: ["I'm working every day.", 'I work every day.'], a: 1, why: 'عادة متكررة → مضارع بسيط.' },
      { q: '___ you listening?', o: ['Do', 'Are', 'Is'], a: 1, why: 'السؤال في المستمر بـ am/is/are.' },
    ],
  },
  {
    id: 'g12', title: 'الماضي البسيط', en: 'Past simple',
    body: () => `
<p>لحاجة حصلت وخلصت في الماضي (إمبارح، الأسبوع اللي فات...). نفس الشكل مع كل الضماير.</p>
${tbl(['نوع الفعل', 'مثال'], [
  ['منتظم: + ed', L('work → worked, play → played, finish → finished')],
  ['آخره e: + d', L('like → liked, use → used')],
  ['شاذ: لازم يتحفظ', L('go → went, have → had, do → did, see → saw, make → made, get → got, come → came, say → said, take → took, know → knew')],
])}
${ex('I worked late yesterday.', 'اشتغلت لحد متأخر إمبارح.')}
${ex('She went to Cairo last week.', 'هي راحت القاهرة الأسبوع اللي فات.')}
<p><b>النفي والسؤال بـ ${L('did')}</b> والفعل يرجع لأصله:</p>
${ex("I didn't see him.", 'ماشفتوش.')}
${ex('Did you finish the report?', 'خلصت التقرير؟')}
${wrong("I didn't went.", "I didn't go.")}
`,
    quiz: [
      { q: 'I ___ to the office yesterday.', o: ['go', 'went', 'goed'], a: 1, why: 'go شاذ → went.' },
      { q: 'She ___ the report last night.', o: ['finish', 'finished', 'finishs'], a: 1, why: 'منتظم → finished.' },
      { q: "We didn't ___ the email.", o: ['saw', 'see', 'seen'], a: 1, why: "بعد didn't الفعل في أصله." },
      { q: '___ you call him?', o: ['Do', 'Did', 'Was'], a: 1, why: 'سؤال عن الماضي → Did.' },
      { q: 'He ___ a mistake.', o: ['maked', 'made', 'make'], a: 1, why: 'make شاذ → made.' },
      { q: 'Past of have:', o: ['haved', 'had', 'has'], a: 1, why: 'have → had.' },
    ],
  },
  {
    id: 'g13', title: 'المستقبل: will / going to', en: 'Future',
    body: () => `
${tbl(['الشكل', 'بنستخدمه إمتى', 'مثال'], [
  [L('will + الفعل'), 'قرار لحظي، وعد، توقع', L("I'll send it now.")],
  [L('am/is/are going to + الفعل'), 'خطة متفق عليها قبل كده', L("I'm going to travel next week.")],
])}
${ex('I will call you later.', 'هكلمك بعدين.')}
${ex("It won't take long.", 'مش هياخد وقت.')}
${ex('We are going to launch the app in May.', 'هنطلق التطبيق في مايو.')}
${ex('Will you be at the meeting?', 'هتكون في الاجتماع؟')}
${note(`${L("won't")} = ${L('will not')}. وبعد ${L('will')} الفعل دايماً في أصله: ${L('She will go')} مش ${L('She will goes')}.`)}
`,
    quiz: [
      { q: 'I ___ call you tomorrow.', o: ['will', 'am', 'did'], a: 0, why: 'وعد للمستقبل → will.' },
      { q: 'She will ___ the file.', o: ['sends', 'send', 'sent'], a: 1, why: 'بعد will الفعل في أصله.' },
      { q: 'We ___ going to travel next month.', o: ['is', 'are', 'will'], a: 1, why: 'we → are going to.' },
      { q: "It ___ take long. (مش هياخد)", o: ["won't", "willn't", "don't"], a: 0, why: "will not = won't." },
      { q: '___ you help me?', o: ['Will', 'Are', 'Do'], a: 0, why: 'طلب في المستقبل → Will you...?' },
    ],
  },
  {
    id: 'g14', title: "can / can't (يقدر)", en: 'can',
    body: () => `
<p>${L('can')} = يقدر / ينفع. نفس الشكل مع كل الضماير، والفعل بعدها في أصله.</p>
${ex('I can speak English.', 'أنا بقدر أتكلم إنجليزي.')}
${ex("She can't come today.", 'هي مش هتقدر تيجي النهاردة.')}
${ex('Can you help me?', 'ممكن تساعدني؟')}
${ex('Can I ask a question?', 'ممكن أسأل سؤال؟')}
${note(`${L('Could you...?')} أكثر أدباً من ${L('Can you...?')} وبتنفع جداً في الشغل.`)}
${wrong('He cans swim.', 'He can swim.')}
${wrong('I can to drive.', 'I can drive.')}
`,
    quiz: [
      { q: 'He ___ swim very well.', o: ['can', 'cans', 'can to'], a: 0, why: 'can ثابتة مع كل الضماير.' },
      { q: 'I can ___ a car.', o: ['drive', 'to drive', 'driving'], a: 0, why: 'بعد can الفعل في أصله من غير to.' },
      { q: '___ you send me the file?', o: ['Can', 'Do', 'Are'], a: 0, why: 'طلب → Can you...?' },
      { q: "She ___ come today. (مش هتقدر)", o: ["don't", "can't", "isn't"], a: 1, why: "النفي → can't." },
      { q: 'More polite request:', o: ['Send me the file.', 'Could you send me the file?'], a: 1, why: 'Could you أكثر أدباً.' },
    ],
  },
  {
    id: 'g15', title: 'in / on / at (الوقت والمكان)', en: 'Prepositions of time & place',
    body: () => `
${tbl(['', 'الوقت', 'المكان'], [
  [L('at'), `ساعة معينة: ${L('at 5 PM, at night')}`, `نقطة/مكان محدد: ${L('at home, at work, at the door')}`],
  [L('on'), `يوم أو تاريخ: ${L('on Monday, on May 5')}`, `على سطح: ${L('on the table, on the wall')}`],
  [L('in'), `شهر/سنة/فترة: ${L('in May, in 2026, in the morning')}`, `جوه: ${L('in the room, in Cairo')}`],
])}
${ex('The meeting is at 10 on Sunday.', 'الاجتماع الساعة 10 يوم الحد.')}
${ex('I was born in 1995.', 'أنا اتولدت سنة 1995.')}
${ex('The file is in the shared folder.', 'الملف في الفولدر المشترك.')}
${note(`احفظ: ${L('in the morning / in the evening')} بس ${L('at night')}.`)}
`,
    quiz: [
      { q: 'The meeting is ___ 3 PM.', o: ['in', 'on', 'at'], a: 2, why: 'ساعة → at.' },
      { q: 'I start work ___ Sunday.', o: ['in', 'on', 'at'], a: 1, why: 'يوم → on.' },
      { q: 'She was born ___ 2001.', o: ['in', 'on', 'at'], a: 0, why: 'سنة → in.' },
      { q: "I'm ___ home now.", o: ['in', 'on', 'at'], a: 2, why: 'at home تعبير ثابت.' },
      { q: 'The keys are ___ the table.', o: ['in', 'on', 'at'], a: 1, why: 'على السطح → on.' },
      { q: 'I study ___ the morning.', o: ['in', 'on', 'at'], a: 0, why: 'in the morning.' },
    ],
  },
  {
    id: 'g16', title: 'كلمات السؤال', en: 'Question words',
    body: () => `
${tbl(['الكلمة', 'المعنى', 'مثال'], [
  [L('What'), 'إيه', L('What is your name?')],
  [L('Where'), 'فين', L('Where do you work?')],
  [L('When'), 'إمتى', L('When is the meeting?')],
  [L('Who'), 'مين', L('Who is your manager?')],
  [L('Why'), 'ليه', L('Why are you late?')],
  [L('How'), 'إزاي', L('How are you?')],
  [L('How much'), 'بكام / كام (غير معدود)', L('How much is it?')],
  [L('How many'), 'كام (معدود)', L('How many files are there?')],
  [L('Which'), 'أنهي', L('Which one do you want?')],
])}
<p>الترتيب: <b>كلمة السؤال + am/is/are أو do/does/did + الفاعل + ...</b></p>
${ex('Where do you live?', 'إنت ساكن فين؟')}
${ex('What did you say?', 'إنت قلت إيه؟')}
${ex('How many users do we have?', 'عندنا كام مستخدم؟')}
`,
    quiz: [
      { q: '___ is the meeting? — At 10.', o: ['Where', 'When', 'Who'], a: 1, why: 'السؤال عن وقت → When.' },
      { q: '___ do you work? — In a bank.', o: ['Where', 'What', 'Why'], a: 0, why: 'السؤال عن مكان → Where.' },
      { q: '___ is your manager? — Mr. Ali.', o: ['What', 'Who', 'Which'], a: 1, why: 'السؤال عن شخص → Who.' },
      { q: '___ are you late? — Traffic.', o: ['Why', 'How', 'When'], a: 0, why: 'السؤال عن السبب → Why.' },
      { q: '___ many rows are in the table?', o: ['How', 'What', 'Which'], a: 0, why: 'How many للمعدود.' },
      { q: 'Choose the correct question:', o: ['Where you live?', 'Where do you live?', 'Where you do live?'], a: 1, why: 'Where + do + you + live.' },
    ],
  },
  {
    id: 'g17', title: 'مراجعة الأخطاء الشائعة', en: 'Common mistakes',
    body: () => `
<p>دي الأخطاء اللي بتتكرر كتير عند المبتدئين (ومنها اللي في ورقة المراجعة بتاعتك):</p>
${tbl(['غلط', 'صح', 'السبب'], [
  [L("He's is a doctor."), L("He's a doctor."), "'s هي is"],
  [L('My wife and I am happy.'), L('My wife and I are happy.'), 'اتنين = are'],
  [L("hesn't / shesn't / itsn't"), L("isn't / 's not"), 'مفيش دمج للضمير'],
  [L("I amn't"), L("I'm not"), 'الشكل الوحيد'],
  [L('Were are you?'), L('Where are you?'), 'where = فين، were = كانوا'],
  [L("She don't like it."), L("She doesn't like it."), "he/she/it → doesn't"],
  [L('I am agree.'), L('I agree.'), 'agree فعل لوحده'],
  [L('He is work here.'), L('He works here.'), 'متجمعش is مع فعل عادي'],
  [L('I have 30 years.'), L('I am 30 years old.'), 'السن بـ am/is/are'],
])}
${note('لما تشك، اسأل نفسك: هل الجملة فيها فعل؟ وهل الفعل مناسب للفاعل؟')}
`,
    quiz: [
      { q: 'Choose the correct sentence:', o: ['I am agree.', 'I agree.', 'I agreeing.'], a: 1, why: 'agree فعل لوحده.' },
      { q: 'Choose the correct sentence:', o: ['He is work here.', 'He works here.', 'He work here.'], a: 1, why: 'he + works.' },
      { q: 'Choose the correct sentence:', o: ['I have 30 years.', 'I am 30 years old.'], a: 1, why: 'السن بـ be.' },
      { q: 'Choose the correct sentence:', o: ["She don't like it.", "She doesn't like it."], a: 1, why: "she → doesn't." },
      { q: '___ were you yesterday?', o: ['Were', 'Where'], a: 1, why: 'where = فين.' },
      { q: 'Choose the correct sentence:', o: ["I amn't ready.", "I'm not ready."], a: 1, why: "I'm not." },
      { q: 'Choose the correct sentence:', o: ["He's is busy.", "He's busy."], a: 1, why: "'s = is." },
    ],
  },
];
