// English for Iraq، كتاب التلميذ للصف الخامس الابتدائي (Garnet Education). ثمانية وحدات، قسمنا كل وحدة إلى بابين (الدروس 1 إلى 4 ثم 5 إلى 8)، والوحدتان 4 و8 مراجعة وهما بابان مستقلان، مع باب للقاموس. المجموع 15 باباً.
// الكتاب لا يحدد الفصل الدراسي، فجعلنا الوحدات 1 إلى 4 في الفصل الأول والوحدات 5 إلى 8 في الفصل الثاني.
// أرقام الصفحات هي أرقام صفحات الكتاب المطبوع كما في خريطة الكتاب (الوحدة 1 ص 6، 2 ص 22، 3 ص 38، 4 ص 54، 5 ص 58، 6 ص 74، 7 ص 90، 8 ص 106، القاموس ص 110). كل درس صفحتان، وأرقام المرجع هي أرقام الصفحة المطبوعة على الصفحة نفسها.
// الأسئلة بالإنجليزية كما في الكتاب والشرح بالعربية. لا تُنسخ كلمات الأغاني والأناشيد.
import { mc, tf, tfx, fl, sf, mt, od, makeAssign } from './qhelp';
import { P5_EN_SUMMARIES } from './p5-english-summaries';

const assign = makeAssign('p5-en');

const ref = (pg, why) => `${why}\n📖 مكان الإجابة في الكتاب: صفحة ${pg}.`;
// دوال الأسئلة: لكل سؤال شرح مفصل ومبسط (why) وإحالة إلى صفحة الكتاب. الإجابة الصحيحة في الاختيار من متعدد تُكتب أولاً (يخلط التطبيق ترتيب الخيارات).
const M = (pg, text, options, why) => ({ ...mc(pg, text, options, 0), why: ref(pg, why) });
const T = (pg, text, why) => ({ ...tf(pg, text, true), why: ref(pg, why) });
const X = (pg, text, fix, why) => ({ ...tfx(pg, text, false, fix), why: ref(pg, why) });
const F = (pg, text, answer, why, accepted = []) => ({ ...fl(pg, text, answer, accepted), why: ref(pg, why) });
const S = (kind, pg, text, model, why) => ({ ...sf(kind, pg, text, model), why: ref(pg, why) });
const W = (kind, pg, text, model, why) => ({ ...sf(kind, pg, text, model), written: true, why: ref(pg, why) });
const MT = (pg, text, pairs, why) => ({ ...mt(pg, text, pairs), why: ref(pg, why) });
const OD = (pg, text, items, why) => ({ ...od(pg, text, items), why: ref(pg, why) });

// مرحلة ابتدائية: لا نطلب كتابة. تُحوَّل أسئلة الكتابة إلى «اختر التعريف الصحيح» أو «اختر الإجابة الصحيحة» أو «رتّب أجزاء الإجابة المتفرقة».
const strip = (s) => s.replace(/\s*\(تكفي[^)]*\)/g, '').replace(/\s+/g, ' ').trim();
const clip = (s, n = 120) => {
  s = strip(s);
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const k = Math.max(cut.lastIndexOf('،'), cut.lastIndexOf('.'));
  const e = k > 50 ? k : cut.lastIndexOf(' ');
  return cut.slice(0, e).replace(/[،.\s]+$/, '') + '.';
};
const chunks = (s) => {
  const w = strip(s).replace(/[.]+$/, '').split(' ');
  const k = w.length <= 9 ? 3 : w.length <= 14 ? 4 : 5;
  const size = Math.ceil(w.length / k);
  const out = [];
  for (let i = 0; i < w.length; i += size) out.push(w.slice(i, i + size).join(' '));
  return out;
};
const termOf = (t) => t.replace(/[؟?]+$/, '').replace(/^(ما المقصود بـ?|ما معنى|ما هو|ما هي|ما|عرّف)\s+/, '').trim();
const simp = (list) => {
  const selves = list.filter((q) => q.type === 'self' && !q.written);
  let n = 0;
  return list.map((q) => {
    if (q.type !== 'self' || q.written) return q;
    const idx = n++;
    const own = clip(q.model);
    const pool = selves.filter((o) => o !== q).map((o) => ({ m: clip(o.model), same: o.kind === q.kind })).filter((o) => o.m !== own);
    pool.sort((a, b) => (a.same === b.same ? Math.abs(a.m.length - own.length) - Math.abs(b.m.length - own.length) : a.same ? -1 : 1));
    const uniq = [...new Set(pool.map((o) => o.m))].slice(0, 3);
    if (uniq.length < 3) return q;
    const wc = strip(q.model).split(' ').length;
    const ch = chunks(q.model);
    if (idx % 3 === 1 && wc <= 20 && ch.length >= 3 && new Set(ch).size === ch.length) {
      return { ...od(q.pageRef, `رتّب أجزاء الإجابة بالترتيب الصحيح: ${q.text}`, ch), why: q.why };
    }
    const term = termOf(q.text);
    if (q.kind === 'define' && term.length <= 40 && !term.includes('؟')) {
      return { type: 'def', pageRef: q.pageRef, term, options: [own, ...uniq], answer: 0, why: q.why };
    }
    return { ...mc(q.pageRef, `اختر الإجابة الصحيحة: ${q.text}`, [own, ...uniq], 0), why: q.why };
  });
};


// Unit 1 (Lessons 1–4): Countries and nationalities (ص 3 إلى 13)
const C1 = [
    M(6, 'My name’s Dima. I’m from Iraq. Where is Dima from?', ['Iraq', 'Italy', 'Thailand', 'France'], 'قالت ديمة إنها من العراق (Iraq).'),
    M(7, 'Is Dima from England?', ['No, she isn’t. She’s from Iraq.', 'Yes, she is.', 'No, she aren’t.', 'Yes, they are.'], 'ديمة من العراق، فالجواب بالنفي: No, she isn’t. وننفي مع she بـ isn’t.'),
    M(7, 'Are Murad and Ali from Turkey?', ['Yes, they are.', 'Yes, he is.', 'No, I’m not.', 'Yes, we isn’t.'], 'السؤال عن شخصين، فنجيب بـ they are. مراد وعلي من تركيا.'),
    M(7, 'Murad and Ali ___ from Italy. They’re from Turkey.', ['aren’t', 'isn’t', 'am not', 'not'], 'الفاعل جمع (Murad and Ali) فنستعمل aren’t، وليس isn’t.'),
    M(8, 'Peter ___ from France. He’s from England.', ['isn’t', 'aren’t', 'am not', 'don’t'], 'بيتر شخص واحد، فننفي بـ isn’t.'),
    M(9, 'Where is Kanda from?', ['She’s from Thailand.', 'She’s Thai from.', 'It’s from Thailand.', 'They’re from Thailand.'], 'كاندا فتاة من تايلاند، فنقول: She’s from Thailand.'),
    F(9, 'Are Hiroshi and Minoru from Thailand? No, they ______.', 'aren’t', 'الإجابة المختصرة السلبية مع they هي aren’t (are not).', ['aren’t', 'aren\'t', 'are not']),
    M(10, 'Which nationality goes with Japan?', ['Japanese', 'Japan', 'Jap', 'Japaner'], 'جنسية اليابان Japanese.'),
    M(10, 'What nationality are you? (You are from Thailand.)', ['I’m Thai.', 'I’m Thailand.', 'I’m from Thai.', 'I Thai.'], 'جنسية تايلاند Thai، ونقول I’m Thai.'),
    F(10, 'Iraq → ______ (nationality)', 'Iraqi', 'جنسية العراق Iraqi.', ['Iraqi']),
    MT(10, 'Match the country with its nationality:', [['Egypt', 'Egyptian'], ['France', 'French'], ['Turkey', 'Turkish'], ['Italy', 'Italian'], ['England', 'English']], 'هذه أزواج الدول والجنسيات في الدرس الثالث.'),
    T(7, 'We say: Firas isn’t from Japan. He’s from Iraq.', 'ننفي الجملة الأولى بـ isn’t ثم نذكر بلده الصحيح بـ He’s from Iraq.'),
    X(13, 'Pandas are from Italy.', 'Pandas are from China.', 'في المشروع المصغر كانت هذه الجملة من الأخطاء التي يجب تصحيحها.'),
    M(13, 'Where are kangaroos from?', ['Australia', 'India', 'Italy', 'Africa'], 'الكنغر حيوان من أستراليا (Australia).'),
    OD(7, 'Put the words in order:', ['Dima', 'is', 'from', 'Iraq'], 'ترتيب الجملة: الفاعل ثم الفعل ثم from ثم البلد: Dima is from Iraq.'),
    W('other', 7, 'Write about yourself: Where are you from? What nationality are you?', 'I’m from Iraq. I’m Iraqi.', 'نكتب جملتين: البلد بـ I’m from، والجنسية بـ I’m.'),
    W('other', 8, 'Write two sentences about a friend using isn’t and is.', 'Peter isn’t from France. He’s from England.', 'هذا مثال من الدرس الثاني، ويصح أي مثال مشابه.'),
];

// Unit 1 (Lessons 5–8): Learning English and my magazine (ص 14 إلى 21)
const C2 = [
    M(14, 'Which sentence is a reason to learn English?', ['Lots of people in the world speak English.', 'English is the only language in the world.', 'There are no books in English.', 'English is not used on the internet.'], 'الجملة الصحيحة موجودة في الدرس: كثير من الناس في العالم يتحدثون الإنجليزية.'),
    M(16, 'Where does Jake live?', ['London', 'Mumbai', 'Cairo', 'Baghdad'], 'جيك إنكليزي ويعيش في لندن (London).'),
    M(16, 'What is the London Eye?', ['A very big wheel', 'A very old bridge', 'A palace', 'A mosque'], 'ذكر النص أن London Eye عجلة كبيرة جداً.'),
    M(16, 'Tower Bridge is ...', ['very old', 'very new', 'very small', 'a big wheel'], 'قال جيك: Tower Bridge is very old.'),
    M(17, 'What is the capital of India?', ['New Delhi', 'Mumbai', 'Baghdad', 'London'], 'Mumbai أكبر مدينة في الهند، لكن العاصمة هي New Delhi.'),
    M(17, 'Who is Riya?', ['Tanvi’s best friend', 'Jake’s sister', 'Tanvi’s mother', 'A teacher'], 'ذكرت تانفي أن اسم صديقتها المقربة Riya.'),
    X(18, 'Jake is French.', 'Jake is English.', 'قال جيك: I’m English. England is in Europe.'),
    X(18, 'The capital of India is Mumbai.', 'The capital of India is New Delhi.', 'Mumbai هي أكبر مدينة فقط، والعاصمة New Delhi.'),
    T(18, 'The London Eye is a big wheel.', 'هذه جملة صحيحة في تمرين Check my understanding.'),
    M(18, 'What is the capital of Lebanon?', ['Beirut', 'Cairo', 'Baghdad', 'Paris'], 'في ملف المعلومات: Capital: Beirut.'),
    M(18, 'What is the symbol of Lebanon?', ['The cedar tree', 'The Eiffel Tower', 'The Taj Mahal', 'The London Eye'], 'ذكر الملف أن cedar tree هي رمز لبنان.'),
    M(19, 'What is the capital of Iraq?', ['Baghdad', 'Erbil', 'Basra', 'Mosul'], 'عاصمة العراق بغداد (Baghdad).'),
    M(19, 'Which two famous rivers are in Iraq?', ['The Tigris and the Euphrates', 'The Nile and the Tigris', 'The Thames and the Nile', 'The Euphrates and the Thames'], 'النهران المشهوران في العراق دجلة (Tigris) والفرات (Euphrates).'),
    MT(19, 'Match the word with the information about Iraq:', [['Baghdad', 'the capital'], ['Tigris and Euphrates', 'two famous rivers'], ['Zagros', 'mountains'], ['Bekhal', 'a waterfall']], 'هذه معلومات ذكرها ملف معلومات العراق.'),
    F(19, 'Iraq is a country in South West ______.', 'Asia', 'العراق دولة في جنوب غرب آسيا (South West Asia).', ['Asia']),
    OD(15, 'Put the words in order:', ['I', 'want', 'to learn', 'English'], 'الجملة الصحيحة: I want to learn English.'),
    W('other', 15, 'Why do you want to learn English? Write one sentence.', 'I want to learn English because I want to travel to other countries.', 'يصح أي سبب من الأسباب في الدرس أو سبب خاص بك.'),
    W('other', 19, 'Write three facts about Iraq.', 'Iraq is a country in South West Asia. The capital is Baghdad. People speak Arabic and Kurdish.', 'هذه المعلومات في ملف معلومات العراق.'),
];

// Unit 2 (Lessons 1–4): Time, daily routines and animals (ص 22 إلى 29)
const C3 = [
    M(22, 'What time is it? 7:45', ['It’s seven forty-five.', 'It’s seven fifteen.', 'It’s eight forty-five.', 'It’s seventeen o’clock.'], 'نقرأ 7:45 هكذا: seven forty-five.'),
    M(22, 'What time is it? 3:00', ['It’s three o’clock.', 'It’s three thirty.', 'It’s thirteen o’clock.', 'It’s three fifteen.'], 'الساعة التامة نقولها بـ o’clock.'),
    F(22, 'It’s eight ______. (8:30)', 'thirty', 'الساعة 8:30 تُقرأ eight thirty.', ['thirty']),
    M(23, 'Which question asks about the time you wake up?', ['What time do you get up?', 'What time do you go to bed?', 'What time do you have lunch?', 'What time do you finish school?'], 'get up معناها يستيقظ.'),
    M(24, 'What time does Mr Hadi get up?', ['At six thirty.', 'At seven thirty.', 'At eight o’clock.', 'At five fifteen.'], 'ذكر الدرس أن السيد هادي يستيقظ في السادسة والنصف (six thirty).'),
    M(24, 'When does Mr Hadi open the zoo?', ['At eight o’clock.', 'At seven o’clock.', 'At eleven fifteen.', 'At five fifteen.'], 'He opens the zoo at eight o’clock.'),
    M(24, 'What does Mr Hadi do at eleven fifteen?', ['He feeds the animals.', 'He cleans the cages.', 'He gets home.', 'He closes the zoo.'], 'في 11:15 يطعم الحيوانات (feeds the animals).'),
    M(25, 'Mr Hadi ___ breakfast at seven o’clock.', ['has', 'have', 'having', 'haves'], 'مع he نستعمل has.'),
    M(25, 'We ___ up at seven thirty.', ['get', 'gets', 'getting', 'got up'], 'مع we نستعمل الفعل بلا s: get.'),
    T(25, 'We use gets with he, she and it.', 'القاعدة: الفعل يأخذ s مع الفاعل المفرد الغائب he وshe وit.'),
    MT(27, 'Match the question with its answer:', [['Does she cook on Sunday?', 'Yes, she does.'], ['When does she wash clothes?', 'On Wednesday.'], ['What does she do on Tuesday?', 'She sees her friends.'], ['Does she clean the house on Thursday?', 'No, she doesn’t.']], 'هذه أسئلة وأجوبة الدرس الثالث عن أعمال المرأة اليومية.'),
    M(28, 'Which adjective is negative?', ['dangerous', 'friendly', 'playful', 'gentle'], 'dangerous صفة سلبية، أما الباقية فإيجابية.'),
    M(29, 'We use ___ for animals and things.', ['it', 'he', 'she', 'they’re'], 'قاعدة Let’s check: he وshe للناس، وit للحيوانات والأشياء.'),
    M(29, 'It’s friendly and intelligent. I know! It’s a ...', ['dolphin', 'snake', 'shark', 'lion'], 'في تمرين الاستماع كان الحيوان الذي يوصف بأنه ودود وذكي هو الدلفين (dolphin).'),
    OD(24, 'Put the words in order:', ['He', 'opens', 'the zoo', 'at eight o’clock'], 'الجملة: He opens the zoo at eight o’clock.'),
    W('other', 23, 'Write about your day: What time do you get up? What time do you go to school?', 'I get up at seven o’clock. I go to school at eight o’clock.', 'نستعمل I get up وI go بلا s.'),
    W('other', 29, 'Write two sentences about an animal using adjectives.', 'A dolphin is friendly. It is intelligent.', 'نستعمل it للحيوان وصفة مناسبة.'),
];

// Unit 2 (Lessons 5–8): Animals, insects and my poster (ص 30 إلى 37)
const C4 = [
    M(31, 'The shark isn’t gentle. It’s very ...', ['dangerous', 'friendly', 'lazy', 'playful'], 'أخبر الدرس أن القرش ليس لطيفاً بل خطير جداً (dangerous).'),
    M(33, 'How many wings do butterflies have?', ['Four', 'Two', 'Six', 'One'], 'قال النص: Butterflies are insects. They have four wings.'),
    M(33, 'What does a caterpillar change into?', ['A butterfly', 'An ant', 'A fly', 'A bird'], 'تتحول اليرقة (caterpillar) إلى فراشة.'),
    M(33, 'What do most butterflies eat?', ['Nectar from flowers', 'Plants and grass', 'Meat', 'Honey from ants'], 'معظم الفراشات تأكل الرحيق من الأزهار.'),
    M(33, 'Where do most ants live?', ['In a colony', 'In a tree', 'In a lake', 'In a cage'], 'تعيش معظم النمل معاً في بيت كبير يسمى colony.'),
    M(33, 'How many wings do flies have?', ['Two', 'Four', 'Six', 'Eight'], 'قال النص: Flies only have two wings.'),
    M(33, 'Why are flies dangerous?', ['They carry disease.', 'They are very big.', 'They eat people.', 'They live in water.'], 'الذباب خطر لأنه يحمل الأمراض.'),
    M(33, 'How much can an ant lift?', ['20 times its own body weight', '2 times its own body weight', '200 times its own body weight', 'Only its own head'], 'ذكر النص أن النملة ترفع 20 ضعف وزن جسمها.'),
    T(33, 'There are queen ants, worker ants and soldier ants.', 'هذه أنواع النمل في المستعمرة كما ذكر النص.'),
    X(34, 'Flies have four wings.', 'Flies have two wings.', 'الفراشات هي التي لها أربعة أجنحة، أما الذباب فله جناحان فقط.'),
    X(34, 'Ants aren’t strong.', 'Ants are strong. An ant can lift 20 times its own body weight.', 'النملة قوية جداً بحسب النص.'),
    M(35, 'The dove is the symbol of ...', ['peace', 'war', 'speed', 'food'], 'في الملصق: Doves are famous as the symbol of peace.'),
    F(35, 'A dove has a long beak and short ______.', 'legs', 'وصف الملصق الحمامة بأن لها منقاراً طويلاً وأرجلاً قصيرة (short legs).', ['legs']),
    MT(33, 'Match the insect with a fact:', [['Butterflies', 'have four wings'], ['Ants', 'live in a colony'], ['Flies', 'carry disease']], 'هذه الحقائق من النص الذي قرأته.'),
    OD(35, 'Put the words in order:', ['Doves', 'can fly', 'very fast'], 'الجملة: Doves can fly very fast.'),
    W('other', 34, 'Write two facts about ants.', 'Most ants live in a colony. An ant can lift 20 times its own body weight.', 'هاتان معلومتان من نص Insects in our life.'),
    W('other', 35, 'Write two sentences about an animal you like.', 'A dove can fly very fast. It is the symbol of peace.', 'يصح أي وصف صحيح لحيوان تحبه.'),
];

// Unit 3 (Lessons 1–4): Sports and how often (ص 38 إلى 45)
const C5 = [
    M(38, 'What’s your favourite sport? Choose a correct answer.', ['I like tennis.', 'I tennis like.', 'I’m tennis.', 'Tennis is me.'], 'نجيب عن الرياضة المفضلة بجملة مثل I like tennis.'),
    M(40, 'We ___ football.', ['play', 'go', 'do', 'make'], 'نستعمل play مع الألعاب وألعاب الكرة.'),
    M(40, 'We ___ swimming.', ['go', 'play', 'do', 'make'], 'الأنشطة التي تنتهي بـ ing مثل swimming تأخذ go.'),
    M(40, 'We ___ karate.', ['do', 'play', 'go', 'have'], 'الأنشطة غير الجماعية مثل karate تأخذ do.'),
    M(40, 'We ___ gymnastics.', ['do', 'play', 'go', 'have'], 'الجمباز نشاط غير جماعي، فنقول do gymnastics.'),
    F(40, 'Yes, I ______ karate on Wednesday.', 'do', 'مع الكاراتيه نستعمل do.', ['do']),
    T(40, 'We say do boxing, not go boxing.', 'الملاكمة استثناء: ينتهي اسمها بـ ing لكننا نقول do boxing.'),
    M(42, 'How often? 100%', ['always', 'often', 'sometimes', 'never'], '100% تعني دائماً: always.'),
    M(42, 'She doesn’t like chocolate, so she ___ eats chocolate.', ['never', 'always', 'often', 'sometimes'], 'لا تحب الشوكولاتة، إذن لا تأكلها أبداً: never.'),
    M(43, 'Our teacher gives us homework every day. The teacher ___ gives them homework.', ['always', 'never', 'sometimes', 'twice'], 'كل يوم تعني دائماً: always.'),
    M(43, 'I only play tennis in summer. He ___ plays tennis.', ['sometimes', 'always', 'never', 'often'], 'يلعب في الصيف فقط، أي أحياناً: sometimes.'),
    MT(42, 'Match the word with how often:', [['always', '100%'], ['often', '75%'], ['sometimes', '50%'], ['never', '0%']], 'جدول كلمات التكرار في الدرس الثالث.'),
    M(44, 'How often do you go to a museum? I go ___ a year.', ['once', 'one', 'first', 'ones'], 'مرة واحدة في السنة: once a year.'),
    M(44, 'What does “twice a week” mean?', ['Two times a week', 'One time a week', 'Every day', 'Never'], 'twice معناها مرتين.'),
    OD(44, 'Put the words in order:', ['How often', 'do you', 'go to', 'a museum?'], 'السؤال: How often do you go to a museum?'),
    W('other', 39, 'Write: Three sports I like are ... and ...', 'Three sports I like are football, swimming and tennis.', 'نكتب ثلاث رياضات نحبها.'),
    W('other', 42, 'Write two sentences with how often words (always, often, sometimes, never).', 'I always play football at the weekend. I never watch TV before school.', 'هذه أمثلة من الدرس، ويصح أي جملتين صحيحتين.'),
];

// Unit 3 (Lessons 5–8): Surveys, sports are great and my poster (ص 46 إلى 53)
const C6 = [
    MT(46, 'Match the verb with the activity:', [['play', 'tennis'], ['go', 'swimming'], ['do', 'karate'], ['have', 'a picnic'], ['help', 'at home']], 'هذه التراكيب وردت في الدرس الخامس (Class survey).'),
    M(47, 'How often do you help at home? Choose a correct answer.', ['Twice a week, on Friday and Saturday.', 'I help at home yesterday.', 'Because I like it.', 'At the sports club.'], 'السؤال How often يسأل عن عدد المرات، فنجيب بـ twice a week.'),
    M(47, '“I never help at home!” means I ...', ['don’t help at home at all', 'help at home every day', 'help at home sometimes', 'help at home twice a week'], 'never تعني أبداً.'),
    M(48, 'Sports are a good way to make ...', ['friends', 'cakes', 'homework', 'photos'], 'قال أحد التلاميذ: making friends is the best thing about sports.'),
    M(49, 'I like sports because I like to be in the park or ___.', ['outside', 'inside', 'asleep', 'late'], 'يحب أن يكون في الحديقة أو خارج البيت (outside).'),
    M(49, 'Swimming is great. It is the best way to keep ...', ['healthy', 'hungry', 'busy', 'quiet'], 'ذكر النص أن السباحة أفضل طريقة للحفاظ على الصحة.'),
    X(50, 'The boy prefers computer games to sports.', 'The boy prefers sports to computer games.', 'قال: I prefer sports to computer games!'),
    T(50, 'Being in a team is a good way to make friends.', 'هذه جملة صحيحة في تمرين Check my understanding.'),
    T(50, 'The boy thinks that swimming is a good way to keep healthy.', 'صحيحة، فقد ذكر الصبي ذلك في النص.'),
    M(51, 'How many players are in a volleyball team?', ['Six', 'Two', 'Eleven', 'Twenty'], 'ذكر الملصق أن فريق الكرة الطائرة فيه ستة لاعبين.'),
    M(51, 'Rule 1 in volleyball is to ...', ['hit the ball over the net', 'kick the ball into a goal', 'catch the ball with a racket', 'run with the ball'], 'القاعدة الأولى: hit the ball over the net.'),
    M(51, 'A volleyball looks like a football, but it is ...', ['softer', 'harder', 'smaller than a tennis ball', 'square'], 'قال الملصق: it is softer.'),
    F(53, 'There is a ______ at the club where you can buy lots of sports equipment.', 'shop', 'ذكر النص أن في النادي shop يبيع معدات رياضية.', ['shop']),
    OD(51, 'Put the words in order:', ['A volleyball team', 'has', 'six players'], 'الجملة: A volleyball team has six players.'),
    W('other', 47, 'Write two sentences about how often you do these things: help at home, watch TV.', 'I help at home twice a week. I never watch TV before school.', 'نستعمل كلمات التكرار once وtwice وnever.'),
    W('other', 49, 'Why do you like sports? Write one sentence.', 'I like sports because I like to be outside.', 'نعطي السبب بـ because.'),
];

// Unit 4: Revision (nationalities, time, animals, how often) (ص 54 إلى 57)
const C7 = [
    M(54, 'Murad and Ali are from Turkey. What’s their nationality?', ['Turkish', 'Turkey', 'Italian', 'Egyptian'], 'جنسية تركيا Turkish.'),
    M(54, 'Minoru is from Japan. What’s his nationality?', ['Japanese', 'Japan', 'Thai', 'French'], 'جنسية اليابان Japanese.'),
    M(54, 'Write the time in numbers: It’s eight forty-five.', ['8:45', '8:15', '7:45', '8:54'], 'forty-five تعني 45 دقيقة.'),
    M(54, 'Mr Hadi ___ to the zoo at eight o’clock.', ['goes', 'go', 'going', 'gone'], 'مع Mr Hadi (he) نستعمل goes.'),
    M(54, 'Our teacher gives us homework once a week. Our teacher ___ gives us homework.', ['sometimes', 'always', 'never', 'often every day'], 'مرة واحدة في الأسبوع تعني أحياناً: sometimes.'),
    M(54, 'I have bread and milk for breakfast every day. I ___ have bread and milk for breakfast.', ['always', 'never', 'sometimes', 'twice'], 'كل يوم تعني دائماً: always.'),
    M(55, 'How many humps does the Arabian camel have?', ['One', 'Two', 'Three', 'None'], 'الجمل العربي له سنام واحد.'),
    M(55, 'How many humps does the Asian camel have?', ['Two', 'One', 'Four', 'None'], 'الجمل الآسيوي له سنامان.'),
    M(55, 'What do camels keep in their humps?', ['Fat', 'Water', 'Sand', 'Grass'], 'ذكر النص أن الجمال تحفظ دهنها في السنام.'),
    M(55, 'Why do camels have thick eyelashes?', ['To protect them from the sand', 'To see in the dark', 'To drink water', 'To walk on sand'], 'الأهداب السميكة تحمي من الرمل.'),
    M(55, 'A thirsty camel can drink about ___ litres of water in one go.', ['135', '13', '1', '1,350'], 'ذكر النص نحو 135 لتراً.'),
    M(55, 'A baby camel is called a ...', ['calf', 'puppy', 'kitten', 'chick'], 'صغير الجمل يسمى calf.'),
    X(55, 'Camels can’t close their noses.', 'Camels can close their noses.', 'ذكر النص أن الجمال تستطيع إغلاق أنوفها.'),
    MT(55, 'Match the camel part with its job:', [['big soft feet', 'to walk on sand'], ['humps', 'to keep fat'], ['thick eyelashes', 'to protect from sand']], 'هذه فوائد أجزاء جسم الجمل كما في النص.'),
    W('other', 54, 'Answer: What time do you get up?', 'I get up at seven o’clock.', 'نقرأ الساعة بالإنجليزية: seven o’clock.'),
    W('other', 55, 'Write two facts about camels.', 'Camels can close their noses. A baby camel is called a calf.', 'هاتان معلومتان في نص Camels.'),
];

// Unit 5 (Lessons 1–4): Food, countable and uncountable nouns (ص 58 إلى 65)
const C8 = [
    M(59, 'Do you like fish? Choose a correct short answer.', ['Yes, I do.', 'Yes, I like.', 'Yes, it is.', 'Yes, I am.'], 'السؤال بـ do، فالجواب المختصر Yes, I do. أو No, I don’t.'),
    M(59, '___ there any apples? Yes, there are lots.', ['Are', 'Is', 'Do', 'Does'], 'apples اسم معدود جمع، فنقول Are there any.'),
    M(59, '___ there any bread? Yes, there is a lot.', ['Is', 'Are', 'Do', 'Have'], 'bread اسم غير معدود، فنقول Is there any.'),
    M(60, 'We use “Are there any …?” with ___ nouns.', ['countable', 'uncountable', 'only food', 'only singular'], 'Are there any مع الأسماء المعدودة الجمع.'),
    M(60, 'We use “Is there any …?” with ___ nouns.', ['uncountable', 'countable plural', 'verbs', 'adjectives'], 'Is there any مع الأسماء غير المعدودة.'),
    M(60, 'Which noun is countable?', ['strawberries', 'rice', 'bread', 'salad'], 'نستطيع أن نقول: one strawberry، two strawberries. أما الباقية فغير معدودة.'),
    M(60, 'Which noun is uncountable?', ['rice', 'apples', 'cookies', 'cherries'], 'لا نقول one rice، two rices، فهو غير معدود.'),
    MT(60, 'Match the food with countable or uncountable:', [['cookies', 'countable'], ['cherries', 'countable'], ['rice', 'uncountable'], ['salad', 'uncountable']], 'هذا التصنيف في الدرس الثاني (I can count / I can’t count).'),
    M(61, 'You can’t count lemonade, but you can count ...', ['tins of lemonade', 'lemonades one', 'lemonade water', 'a lemonades'], 'نعد الحاويات: a tin of lemonade, two tins of lemonade.'),
    F(61, 'a ______ of chocolates', 'box', 'الحاوية هنا box: a box of chocolates.', ['box']),
    M(62, 'Would you like some bread?', ['Yes, please.', 'Yes, I would like not.', 'No, I don’t like.', 'I’m bread.'], 'نقبل العرض بأدب بـ Yes, please.'),
    M(62, 'Would you like lemonade or tea? You like tea more.', ['I’d prefer tea, please.', 'I’d prefer lemonade, tea.', 'I tea.', 'Tea likes me.'], 'نستعمل I’d prefer لنذكر ما نفضله.'),
    M(63, 'How many cookies are there? There are only ___.', ['four', 'a lot', 'any', 'some bread'], 'سأل How many فيكون الجواب عدداً، وهنا four.'),
    T(60, 'We say “Is there any salad?” because salad is uncountable.', 'السلطة غير معدودة، فنستعمل Is there any.'),
    OD(62, 'Put the words in order:', ['Would you', 'like', 'some', 'bread?'], 'الجملة: Would you like some bread?'),
    W('other', 59, 'Write two sentences about your food: I like ... I don’t like ...', 'I like fish. I don’t like cherries.', 'نكتب ما نحبه وما لا نحبه من الطعام.'),
    W('other', 61, 'Write one question with Is there any ... ? and one with Are there any ... ?', 'Is there any bread? Are there any apples?', 'bread غير معدود، وapples معدود جمع.'),
];

// Unit 5 (Lessons 5–8): Lunchbox, a picnic story and Is there? Are there? (ص 66 إلى 73)
const C9 = [
    M(66, 'Which noun is uncountable?', ['bread', 'apples', 'cherries', 'cookies'], 'bread غير معدود، فنقول there is some bread.'),
    M(68, 'How is the family going to the lake?', ['By car', 'By boat', 'By plane', 'On foot'], 'ذكر النص: They are going there by car.'),
    M(68, 'Who is driving the car?', ['Dad', 'Mum', 'Amal', 'Tariq'], 'قال النص: Dad is driving.'),
    M(68, 'Where are Amal and Tariq sitting?', ['In the back of the car', 'Next to Dad', 'Under a tree', 'In the lake'], 'ذكر النص أنهما يجلسان في الخلف.'),
    M(68, 'Where does the family sit at the lake?', ['Under a big tree', 'On a boat', 'In a car', 'In a shop'], 'وجدوا شجرة كبيرة ليجلسوا تحتها (under).'),
    M(69, 'What does Dad catch?', ['A big fish', 'A bird', 'A rabbit', 'A butterfly'], 'ذهب الأب للصيد وأمسك سمكة كبيرة.'),
    M(69, 'What do the children collect?', ['Sticks of wood', 'Fish', 'Cookies', 'Stones'], 'جمع الأولاد أعواداً من الخشب لإشعال النار.'),
    X(69, 'Mum caught a big fish.', 'Dad caught a big fish.', 'الأب هو من أمسك السمكة.'),
    T(69, 'They cooked the fish on a fire.', 'ذكر النص أنهم طبخوا السمكة على النار.'),
    OD(70, 'Put the story in order:', ['They got into the car.', 'They drove to the lake.', 'First, they unpacked the picnic bag.', 'Then Dad went fishing in the lake.', 'Dad caught a fish.', 'They cooked the fish.'], 'هذا هو ترتيب أحداث القصة كما في تمرين Check my understanding.'),
    M(70, '___, they unpacked the picnic bag. (the first thing)', ['First', 'Finally', 'Never', 'Always'], 'نستعمل First للحدث الأول.'),
    M(72, 'Is there any salad on this plate? Yes, there ___.', ['is', 'are', 'does', 'have'], 'salad غير معدود، فالجواب Yes, there is.'),
    M(73, 'Are there any strawberries on this plate? Yes, there ___.', ['are', 'is', 'do', 'have'], 'strawberries معدود جمع، فالجواب Yes, there are.'),
    F(73, 'Is it number three? Yes, it ______.', 'is', 'الجواب المختصر مع it هو Yes, it is.', ['is']),
    W('other', 67, 'Write about your lunchbox: In my lunchbox there are ... and there is some ...', 'In my lunchbox there are two apples and there is some bread.', 'apples معدود جمع وbread غير معدود.'),
    W('other', 71, 'Write your own story: My Picnic (2–3 sentences).', 'I went on a picnic with my family. First, we got into the car. It was a great day!', 'نستعمل كلمات الترتيب وصيغة الماضي كما في القصة.'),
];

// Unit 6 (Lessons 1–4): In the city: shops, places and Fun City (ص 74 إلى 81)
const C10 = [
    M(74, 'Where can you get meat from?', ['The butcher’s', 'The bakery', 'The bank', 'The pharmacy'], 'اللحم نشتريه من butcher’s.'),
    M(74, 'Where can you get bread from?', ['The bakery', 'The butcher’s', 'The toy shop', 'The bank'], 'الخبز من المخبز (bakery).'),
    M(74, 'Where can you get money from?', ['The bank', 'The bakery', 'The school', 'The park'], 'نأخذ المال من المصرف (bank).'),
    T(74, 'We buy bread at the bakery.', 'الخبز يباع في المخبز.'),
    M(76, 'Excuse me. Where’s the toy shop? — It’s on Green Street ___ the bank.', ['next to', 'between', 'behind', 'in'], 'في المحادثة: It’s on Green Street next to the bank.'),
    M(76, 'The shoe shop is on Green Street ___ the clothes shop and the bakery.', ['between', 'next to', 'opposite', 'behind'], 'يقع بين المحلين فنقول between.'),
    M(76, 'The fruit and vegetable stall is on Red Street ___ the butcher’s.', ['opposite', 'between', 'next to', 'in'], 'ذكر المحادثة: opposite the butcher’s.'),
    MT(77, 'Match what to buy with the shop:', [['teddy bear, ball, kite', 'toy shop'], ['bread, cakes, cookies', 'bakery'], ['meat', 'butcher’s'], ['trainers, boots, shoes', 'shoe shop'], ['shirt, skirt, trousers', 'clothes shop']], 'هذه قائمة ماذا نشتري في الدرس الثاني.'),
    M(78, 'At 10.30, Mum was at the ___.', ['pharmacy', 'toy shop', 'butcher’s', 'park'], 'ذكر النص: At 10.30, Mum was at the pharmacy.'),
    M(78, 'Where were Rahaf and Ameer at 10.45?', ['At the toy shop', 'At the pharmacy', 'At the bank', 'At the park'], 'ذكر النص: At 10.45, Rahaf and Ameer were at the toy shop.'),
    M(79, 'Where ___ you yesterday? I ___ at home.', ['were … was', 'was … were', 'are … is', 'is … am'], 'مع you نستعمل were، ومع I نستعمل was.'),
    M(79, 'Where was Rahaf at 11.30?', ['She was at the park.', 'She was at the bank.', 'She were at the park.', 'She is at the park.'], 'جاء في الجواب: She was at the park.'),
    M(80, 'We went on holiday to ___. My favourite day was at Fun City.', ['Erbil', 'Baghdad', 'Basra', 'Mosul'], 'ذكر النص أنهم ذهبوا في عطلة إلى أربيل (Erbil).'),
    M(81, 'Would you like to go on the super swing? (You think it’s dangerous.)', ['No, I wouldn’t. It’s dangerous.', 'Yes, please.', 'No, I’m not dangerous.', 'I wouldn’t yes.'], 'نرفض بأدب ونذكر السبب: No, it’s dangerous.'),
    OD(76, 'Put the words in order:', ['It’s', 'on Green Street', 'next to', 'the bank'], 'الجملة: It’s on Green Street next to the bank.'),
    W('other', 77, 'Where can you buy a kite? Write a full sentence.', 'You can buy a kite at the toy shop.', 'الطائرة الورقية (kite) تباع في محل الألعاب.'),
    W('other', 79, 'Where were you yesterday at 8 o’clock? Write a full sentence.', 'I was at school.', 'مع I نستعمل was، ويصح أي مكان صحيح.'),
];

// Unit 6 (Lessons 5–8): Souvenirs and a fun day out (ص 82 إلى 89)
const C11 = [
    M(82, 'What are souvenirs?', ['Little things that help you remember a place you visited', 'Big things you eat at a picnic', 'Places where you buy food', 'Games for the park'], 'عرّف الدرس الهدايا التذكارية بأنها أشياء صغيرة تساعدك على تذكر مكان زرته في العطلة.'),
    M(82, 'Which tower is in the picture of souvenirs from another country?', ['The Eiffel Tower', 'The Tower Bridge', 'The Taj Mahal', 'The London Eye'], 'ذكر الدرس The Eiffel Tower.'),
    M(82, 'The Eiffel Tower is in ...', ['France', 'Italy', 'Thailand', 'Egypt'], 'برج إيفل في باريس، فرنسا.'),
    M(84, 'Which place is open every day except Monday?', ['The place with roller coasters and a big wheel', 'Water World', 'Magic Castles', 'All of them'], 'الإعلان عن الألعاب يقول: Open: Every day except Monday.'),
    M(84, 'In the fun place, how much do children under 5 pay?', ['Nothing, it is free', '1500 IQD', '2000 IQD', '9000 IQD'], 'ذكر الإعلان: Children under 5: Free.'),
    M(85, 'How many pools does Water World have?', ['Three', 'Two', 'One', 'Five'], 'ذكر الإعلان 3 pools.'),
    M(85, 'When are the swimming lessons at Water World?', ['Tuesday and Wednesday', 'Thursday and Friday', 'Saturday and Sunday', 'Every day'], 'ذكر الإعلان: Swimming lessons: Tuesday and Wednesday.'),
    M(85, 'How much is a child’s ticket at Water World?', ['3000 IQD', '5000 IQD', '4500 IQD', '9000 IQD'], 'ثمن الطفل في Water World هو 3000 دينار.'),
    M(85, 'At Magic Castles you can look in the magic pool and ...', ['make a wish', 'catch a fish', 'buy a house', 'learn to swim'], 'ذكر الإعلان: Look in the magic pool and make a wish.'),
    MT(85, 'Match the place with something you can do or see:', [['Water World', 'swim with fish'], ['Magic Castles', 'see the magic waterfall'], ['The fun place', 'ride the roller coaster']], 'هذه معلومات وردت في الإعلانات الثلاثة.'),
    M(86, 'Which question asks about the price?', ['How much does it cost to go in?', 'What is your place called?', 'What days is it open?', 'What time does it close?'], 'السؤال عن الثمن هو How much does it cost?'),
    M(86, 'Which question asks about the days?', ['What days is it open?', 'What time does it open?', 'What can you do there?', 'What is your place called?'], 'السؤال عن الأيام هو What days is it open?'),
    M(86, 'In the postcard, where did the writer go on the big wheel?', ['In Al-Zawraa Park', 'In Erbil', 'In Basra', 'In London'], 'ذكرت البطاقة: First, we went on the big wheel in Al-Zawraa Park.'),
    F(86, 'Today, we are going on a boat on the River ______.', 'Tigris', 'ذكرت البطاقة أنهم سيركبون قارباً على نهر دجلة (Tigris).', ['Tigris']),
    W('other', 86, 'Think of a fun day out. Write its name, what you can do there and what days it is open.', 'My fun day out is Fun Park. You can go on a big wheel. It is open every day except Monday.', 'يصح أي مكان تسلية تتخيله ما دامت الجمل صحيحة.'),
    W('other', 82, 'Write about one souvenir you like.', 'I like the mug. It’s a souvenir from Egypt.', 'نكتب عن هدية تذكارية ونذكر المكان.'),
];

// Unit 7 (Lessons 1–4): Weather, holiday plans (going to), whose bag and presents (ص 90 إلى 97)
const C12 = [
    M(90, 'Which word is a season?', ['autumn', 'sunny', 'windy', 'rainy'], 'الفصول الأربعة: spring وsummer وautumn وwinter. أما الباقية فهي كلمات طقس.'),
    M(91, 'It’s cold. They’re wearing coats and scarves. Which season is it?', ['winter', 'summer', 'autumn', 'spring'], 'المعاطف والأوشحة تدل على الشتاء (winter).'),
    M(92, 'I’m going to ___ on holiday to Egypt.', ['go', 'went', 'going', 'goes'], 'بعد going to نستعمل الفعل بصورته الأصلية: go.'),
    M(92, 'We’re going to ___ there by plane.', ['fly', 'flew', 'flying', 'flies'], 'بعد going to نكتب الفعل الأصلي: fly.'),
    M(92, 'We’re going to ___ the pyramids.', ['visit', 'visited', 'visiting', 'visits'], 'بعد going to نكتب visit.'),
    M(92, 'It’s going to ___ hot and sunny.', ['be', 'is', 'been', 'being'], 'نقول It’s going to be hot.'),
    M(92, 'My brother ___ going to learn to row a boat.', ['is', 'am', 'are', 'be'], 'مع my brother (he) نستعمل is.'),
    M(92, 'I ___ going to take lots of photos.', ['am', 'is', 'are', 'do'], 'مع I نستعمل am: I’m going to take.'),
    F(92, 'We ______ going to visit the pyramids. (am / is / are)', 'are', 'مع we نستعمل are.', ['are', 'We’re', 'we’re']),
    X(92, 'I’m going to riding a camel in the desert.', 'I’m going to ride a camel in the desert.', 'بعد going to نكتب الفعل الأصلي ride، وليس riding.'),
    OD(92, 'Put the words in order:', ['We’re', 'going to', 'fly', 'there by plane'], 'الجملة: We’re going to fly there by plane.'),
    M(94, 'Whose big black bag is this? — It’s ___.', ['mine', 'my', 'me', 'I'], 'نستعمل mine بعد is دون اسم بعده: It’s mine.'),
    M(95, 'It’s your book. It’s ___.', ['yours', 'your', 'you', 'yourself'], 'ضمير الملكية لـ your هو yours.'),
    M(95, 'It’s her pencil case. It’s ___.', ['hers', 'her', 'she', 'herself'], 'ضمير الملكية لـ her هو hers.'),
    MT(95, 'Match the word with its possessive pronoun:', [['my', 'mine'], ['your', 'yours'], ['her', 'hers'], ['his', 'his']], 'هذه ضمائر الملكية في تمرين Listen and say.'),
    M(97, 'I bought you a watch. Do you like ___?', ['it', 'them', 'they', 'those'], 'watch مفرد فنقول it. وللجمع (flowers) نقول them.'),
    W('other', 92, 'Write two sentences about your next holiday using going to.', 'I’m going to go to Egypt. I’m going to take lots of photos.', 'نستعمل am أو is أو are قبل going to.'),
    W('other', 96, 'Write: What presents are you going to buy for your family?', 'I’m going to buy a scarf for my mum.', 'نستعمل I’m going to buy ثم الهدية ولمن.'),
];

// Unit 7 (Lessons 5–8): Holiday weather, past tense, travel and a dream (ص 98 إلى 105)
const C13 = [
    M(98, 'We went to the beach. It was sunny and very ___.', ['hot', 'cold', 'snowy', 'windy'], 'ذكر النص أنه كان مشمساً وحاراً جداً.'),
    M(98, 'We ___ take any photos because it was windy.', ['didn’t', 'don’t', 'doesn’t', 'not'], 'لنفي الفعل في الماضي نستعمل didn’t.'),
    MT(98, 'Match the verb with its past form:', [['go', 'went'], ['buy', 'bought'], ['ride', 'rode'], ['fly', 'flew']], 'هذه أفعال وردت في نص Holiday weather.'),
    F(98, 'I ______ lots of souvenirs. (buy – past)', 'bought', 'ماضي buy هو bought.', ['bought']),
    M(99, 'Last spring we went to the marshes in the south of Iraq. The weather was ...', ['cool and mild', 'very cold and snowy', 'hot and humid', 'windy and dry'], 'في المطابقة كان طقس الأهوار معتدلاً وبارداً قليلاً (cool and mild).'),
    M(99, 'We went to the mountains in the north. It was very cold and snowy. We made a ...', ['snowman', 'sandcastle', 'picnic', 'boat'], 'في الثلج صنعنا رجل ثلج (snowman).'),
    M(100, 'How is Jena’s school going to travel on its picnic?', ['By ferryboat', 'By plane', 'By train', 'On foot'], 'ذكر النص أنهم سيذهبون بعبّارة (ferryboat) على النهر.'),
    M(102, 'Choose the correct sentence.', ['I go to school by bus.', 'I go to school on bus.', 'I go to school by foot.', 'I go to school at bus.'], 'نقول by مع وسائل النقل، وon foot للمشي.'),
    M(102, 'I go to school ___ foot.', ['on', 'by', 'in', 'at'], 'الاستثناء: on foot.'),
    M(103, 'In the poster, the child floated in the ...', ['Dead Sea', 'Tigris', 'Nile', 'Red Sea'], 'ذكر الملصق: I floated in the Dead Sea.'),
    M(103, 'He ate ___ in Jordan.', ['mansaf', 'kleicha', 'masgouf', 'pizza'], 'ذكر الملصق أنه أكل المنسف (mansaf).'),
    M(103, 'He saw the caves in ...', ['Petra', 'Babylon', 'Erbil', 'Paris'], 'ذكر الملصق: I saw the caves in Petra.'),
    M(104, 'On a rainy Saturday, Karam is at home reading a book about ...', ['France', 'Egypt', 'Iraq', 'Japan'], 'ذكرت القصة أن كتابه عن فرنسا.'),
    M(105, 'Karam’s ___ wins the School Challenge.', ['photo', 'poster', 'book', 'dream'], 'ذكرت القصة: Karam’s photo wins the School Challenge.'),
    OD(104, 'Put the events in order:', ['Karam reads a book about France.', 'He has a lovely dream.', 'He takes lots of photos.', 'He shows his teacher a photo.', 'His photo wins the School Challenge.'], 'هذا ترتيب أحداث قصة كرم.'),
    W('other', 98, 'Write two sentences about your last holiday using went and bought.', 'Last summer I went to Erbil. I bought a souvenir.', 'نستعمل الماضي went وbought.'),
    W('other', 102, 'Write: How do you go to school?', 'I go to school by bus.', 'نقول by مع وسيلة النقل، وon foot للمشي.'),
];

// Unit 8: Revision (food, places, holidays, going to, past tense) (ص 106 إلى 109)
const C14 = [
    M(106, 'Are there any apples? No, there ___.', ['aren’t', 'isn’t', 'don’t', 'not'], 'apples معدود جمع، فنجيب No, there aren’t.'),
    M(106, 'Is there any rice? No, there ___.', ['isn’t', 'aren’t', 'doesn’t', 'not are'], 'rice غير معدود، فنجيب No, there isn’t.'),
    M(106, 'Would you like lemonade or tea? You like lemonade more.', ['I’d prefer lemonade, please.', 'I’d prefer tea, please.', 'Yes, I do.', 'No, there isn’t.'], 'نختار ما نفضله بـ I’d prefer.'),
    M(106, 'This is Noor’s pencil case. It’s ___.', ['hers', 'her', 'she', 'his'], 'نور فتاة، وضمير الملكية hers.'),
    M(106, 'Where are you going to go on holiday?', ['I’m going to go to Egypt.', 'I went to Egypt.', 'I go to Egypt yesterday.', 'I going Egypt.'], 'السؤال عن المستقبل بـ going to، فنجيب بـ I’m going to.'),
    M(107, 'My holiday ___ great.', ['was', 'is', 'were', 'be'], 'نتحدث عن الماضي، فنقول was.'),
    M(107, 'We ___ to Egypt. (go)', ['went', 'go', 'goes', 'going'], 'ماضي go هو went.'),
    M(107, 'We ___ there by plane. (fly)', ['flew', 'fly', 'flied', 'flown'], 'ماضي fly هو flew.'),
    M(107, 'My little sister ___ it and she cried. (not like)', ['didn’t like', 'doesn’t like', 'don’t like', 'not liked'], 'نفي الماضي: didn’t + الفعل الأصلي.'),
    M(107, 'I ___ lots of souvenirs. (buy)', ['bought', 'buyed', 'buy', 'buying'], 'ماضي buy هو bought.'),
    M(107, 'I ___ on a camel with my dad. (ride)', ['rode', 'ride', 'rided', 'riding'], 'ماضي ride هو rode.'),
    MT(107, 'Match the verb with its past form:', [['see', 'saw'], ['take', 'took'], ['do', 'did'], ['go', 'went']], 'هذه أفعال وردت في الرسالة.'),
    OD(109, 'Put the words in order:', ['We’re', 'going to', 'have', 'a party'], 'الجملة: We’re going to have a party.'),
    W('other', 107, 'Write three sentences about your last holiday (an email to a friend).', 'My holiday was great. We went to Erbil. I bought a souvenir.', 'نستعمل was وwent وbought.'),
    W('other', 106, 'Write about where you are going to go on your next holiday and how.', 'I’m going to go to Basra by car. I’m going to take lots of photos.', 'نستعمل going to والوسيلة بـ by.'),
];

// Your dictionary: key words of the book (ص 110 إلى 121)
const C15 = [
    M(110, 'What does “capital” mean?', ['عاصمة', 'علم', 'قلعة', 'ساحل'], 'capital تعني عاصمة، مثل: Baghdad is the capital of Iraq.'),
    M(110, 'What does “flag” mean?', ['علم', 'قصر', 'برج', 'رمز'], 'flag تعني علم الدولة.'),
    M(110, 'What does “symbol” mean?', ['رمز', 'جنسية', 'عاصمة', 'مئذنة'], 'symbol تعني رمز، مثل: cedar tree.'),
    M(110, 'What does “nationality” mean?', ['جنسية', 'عاصمة', 'ساحل', 'برج'], 'nationality تعني الجنسية، مثل: Iraqi.'),
    M(112, 'What does “dangerous” mean?', ['خطر', 'ذكي', 'كسول', 'مرح'], 'dangerous تعني خطر.'),
    M(112, 'What does “intelligent” mean?', ['ذكي', 'خطر', 'نعسان', 'كسول'], 'intelligent تعني ذكي.'),
    M(112, 'What does “disease” mean?', ['مرض', 'حشرة', 'رحيق', 'وزن'], 'disease تعني مرض.'),
    M(114, 'What does “always” mean?', ['دائماً', 'أبداً', 'مرتين', 'أحياناً'], 'always تعني دائماً.'),
    M(114, 'What does “sometimes” mean?', ['أحياناً', 'دائماً', 'أبداً', 'مرة'], 'sometimes تعني أحياناً.'),
    M(114, 'What does “prefer” mean?', ['يفضّل', 'يحمي', 'يجمع', 'يتمرن'], 'prefer تعني يفضّل.'),
    M(116, 'What does “hump” mean?', ['سنام', 'رموش', 'ابن الجمل', 'مهمة'], 'hump تعني سنام الجمل.'),
    M(116, 'What does “protect” mean?', ['يحمي', 'يجمع', 'يقارن', 'يطعم'], 'protect تعني يحمي.'),
    M(117, 'What does “delicious” mean?', ['لذيذ', 'ناعم', 'سميك', 'مبكراً'], 'delicious تعني لذيذ.'),
    M(119, 'What does “pyramid” mean?', ['هرم', 'سفينة', 'مطار', 'حلم'], 'pyramid تعني هرم.'),
    MT(114, 'Match the word with its meaning:', [['once', 'مرة'], ['twice', 'مرتين'], ['never', 'أبداً'], ['often', 'كثيراً']], 'هذه كلمات التكرار في الوحدة الثالثة.'),
    MT(119, 'Match the word with its meaning:', [['airport', 'مطار'], ['flight', 'رحلة جوية'], ['dream', 'حلم'], ['ship', 'سفينة']], 'هذه كلمات من الوحدة السابعة.'),
    W('other', 110, 'Write a sentence with the word “capital”.', 'Baghdad is the capital of Iraq.', 'نكتب جملة صحيحة فيها الكلمة.'),
    W('other', 114, 'Write a sentence with the word “sometimes”.', 'I sometimes play tennis with my friends.', 'نضع sometimes قبل الفعل.'),
];

export const P5_EN = {
  id: 'p5-en', subject: 'اللغة الإنجليزية', title: 'اللغة الإنجليزية',
  chapters: [
    { id: 'c1', semester: 1, title: 'Unit 1 (Lessons 1–4): Countries and nationalities', pages: [3, 13] },
    { id: 'c2', semester: 1, title: 'Unit 1 (Lessons 5–8): Learning English and my magazine', pages: [14, 21] },
    { id: 'c3', semester: 1, title: 'Unit 2 (Lessons 1–4): Time, daily routines and animals', pages: [22, 29] },
    { id: 'c4', semester: 1, title: 'Unit 2 (Lessons 5–8): Animals, insects and my poster', pages: [30, 37] },
    { id: 'c5', semester: 1, title: 'Unit 3 (Lessons 1–4): Sports and how often', pages: [38, 45] },
    { id: 'c6', semester: 1, title: 'Unit 3 (Lessons 5–8): Surveys, sports are great and my poster', pages: [46, 53] },
    { id: 'c7', semester: 1, title: 'Unit 4: Revision (nationalities, time, animals, how often)', pages: [54, 57] },
    { id: 'c8', semester: 2, title: 'Unit 5 (Lessons 1–4): Food, countable and uncountable nouns', pages: [58, 65] },
    { id: 'c9', semester: 2, title: 'Unit 5 (Lessons 5–8): Lunchbox, a picnic story and Is there? Are there?', pages: [66, 73] },
    { id: 'c10', semester: 2, title: 'Unit 6 (Lessons 1–4): In the city: shops, places and Fun City', pages: [74, 81] },
    { id: 'c11', semester: 2, title: 'Unit 6 (Lessons 5–8): Souvenirs and a fun day out', pages: [82, 89] },
    { id: 'c12', semester: 2, title: 'Unit 7 (Lessons 1–4): Weather, holiday plans (going to), whose bag and presents', pages: [90, 97] },
    { id: 'c13', semester: 2, title: 'Unit 7 (Lessons 5–8): Holiday weather, past tense, travel and a dream', pages: [98, 105] },
    { id: 'c14', semester: 2, title: 'Unit 8: Revision (food, places, holidays, going to, past tense)', pages: [106, 109] },
    { id: 'c15', semester: 2, title: 'Your dictionary: key words of the book', pages: [110, 121] },
  ],
  questions: [
    ...assign(1, simp(C1)), ...assign(2, simp(C2)), ...assign(3, simp(C3)), ...assign(4, simp(C4)),
    ...assign(5, simp(C5)), ...assign(6, simp(C6)), ...assign(7, simp(C7)), ...assign(8, simp(C8)),
    ...assign(9, simp(C9)), ...assign(10, simp(C10)), ...assign(11, simp(C11)), ...assign(12, simp(C12)),
    ...assign(13, simp(C13)), ...assign(14, simp(C14)), ...assign(15, simp(C15)),
  ],
};

P5_EN.chapters.forEach((c) => { if (P5_EN_SUMMARIES[c.id]) c.summary = P5_EN_SUMMARIES[c.id]; });
