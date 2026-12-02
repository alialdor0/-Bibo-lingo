// اللغة الإنجليزية للصف الثاني المتوسط (English for Iraq).
// القواعد مأخوذة من «Grammar and functions reference» في آخر الكتاب، والمفردات من دروس الوحدات.
// ورقم الصفحة في pageRef هو رقم الصفحة في الكتاب (يقع داخل مدى صفحات الوحدة).

import { mc, tf, tfx, fl, sf, od, mt, pk, makeAssign } from '../qhelp';
import { ENG_X } from './m2-english-extras';

const assign = makeAssign('eng');

const U1 = [
  mc(6, 'This is my ____ book. (one sister)', ["sister's", "sisters'", 'sisters', "sister"]),
  mc(6, 'The ____ toys are on the floor. (many children)', ["children's", "childrens'", "childs'", 'children']),
  mc(6, 'My ____ friend lives in Basra. (two sisters, one friend)', ["sisters'", "sister's", 'sisters', "sisters's"]),
  tfx(6, "With a regular plural noun, the apostrophe comes before the s (sister's = two sisters).", false, "With a regular plural noun the apostrophe comes after the s: my sisters' friend (more than one sister). With a singular noun it comes before the s: my sister's friend."),
  fl(7, 'He enjoys ____ (swim) in the river.', 'swimming'),
  mc(7, 'She likes ____.', ['cooking', 'cook', 'to cooking', 'cooked']),
  mc(7, 'He ____ football and enjoys cycling.', ['likes', 'like', 'liking', 'to like']),
  tfx(7, 'She likes to running.', false, 'She likes running. (like + noun or verb + -ing)'),
  sf('list', 7, 'Which verbs follow the same pattern as "like" (noun or -ing)? Name four.', 'avoid, enjoy, hate, dislike, finish, start. (Example: He enjoys cycling. He hates bikes.)'),
  fl(8, 'I have lived in Basra ____ ten years.', 'for'),
  fl(8, 'I have lived in Basra ____ I was born.', 'since'),
  fl(8, 'She has been asleep ____ three hours.', 'for'),
  fl(8, 'My parents have known each other ____ 2004.', 'since'),
  sf('diff', 8, 'What is the difference between "for" and "since"?', '"for" is followed by a period of time (two weeks, three years). "since" is followed by a specific time or event when something started (2015, school started).'),
  od(5, "Make a suggestion: put the words in order.", ["Let's", 'have', 'articles', 'about', 'the', 'school']),
  mc(5, 'Which sentence makes a suggestion?', ["Let's write our own magazine.", 'I wrote a magazine yesterday.', 'The magazine is very long.', 'She is the editor.']),
  sf('other', 5, 'Write two suggestions for a school magazine. Use "Let\'s" and "Why don\'t we ...?"', "Let's have a sports page. Why don't we interview the headmaster?"),
  mt(5, 'Match each word with its meaning:', [['article', 'a piece of writing in a newspaper or magazine'], ['cover', 'the outside of a book or magazine'], ['edit', 'to check and correct a piece of writing'], ['print', 'to put words or pictures on paper with a machine']]),
  mt(5, 'Match each English word with its Arabic meaning:', [['article', 'مقال'], ['cover', 'غلاف'], ['editor', 'محرر'], ['photographer', 'مصور'], ['magazine', 'مجلة']]),
  fl(5, 'An ____ checks and corrects a piece of writing.', 'editor'),
  mc(5, 'What do (n.) and (v.) mean in a dictionary?', ['noun and verb', 'name and view', 'number and verb', 'noun and voice']),
  mc(9, 'A reporter is a person ____ writes news stories.', ['who', 'which', 'whose', 'where']),
  fl(9, 'The boy ____ is standing there is my brother.', 'who'),
  mc(10, 'I ____ TV when the phone rang.', ['was watching', 'watched', 'am watching', 'watch']),
  mc(10, 'While we ____ football, it started to rain.', ['were playing', 'played', 'play', 'are playing']),
  sf('diff', 10, 'When do we use the past continuous and the past simple together?', 'We use the past continuous for a longer action in progress in the past (was watching) and the past simple for a shorter action that happened in the middle of it (rang). Example: I was watching TV when the phone rang.'),
  sf('other', 7, 'Write two sentences about what you like and dislike. Use the -ing form.', 'I like reading stories. I dislike washing the dishes.'),
  pk(6, 'Choose the correct answer (five only).', 5, [
    mc(6, "The ____ father is a doctor. (one child)", ["child's", "children's", 'childs', "childs'"]),
    mc(7, 'I enjoy ____.', ['playing', 'play', 'to played', 'played']),
    mc(8, 'We have lived here ____ 2018.', ['since', 'for', 'at', 'in']),
    mc(8, 'She has studied English ____ five years.', ['for', 'since', 'at', 'on']),
    mc(9, 'This is the girl ____ won the prize.', ['who', 'which', 'whose', 'what']),
    mc(10, 'He ____ when I arrived.', ['was sleeping', 'sleeps', 'sleep', 'sleeping']),
  ]),
];

const U2 = [
  mc(17, 'You ____ eat too many sweets.', ["shouldn't", 'should to', "don't should", 'shouldn']),
  mc(17, 'She has a toothache. She ____ go to the dentist.', ['should', 'should to', 'shoulds', 'shouldn\'t']),
  fl(17, 'You should ____ (drink) more water.', 'drink'),
  tfx(17, 'He should to go home now.', false, 'He should go home now. (should + infinitive without "to")'),
  sf('define', 17, 'When do we use "should" and "shouldn\'t"? Give an example.', 'We use should and shouldn\'t to give advice: something is a good idea (should) or a bad idea (shouldn\'t) in our opinion. They are always followed by the infinitive without "to". Example: You\'ve got an exam tomorrow, so you shouldn\'t stay up late.'),
  od(20, "Give advice: put the words in order.", ['You', "shouldn't", 'eat', 'so', 'many', 'crisps']),
  mc(18, "There's ____ noise. I can't hear what you're saying.", ['too much', 'too many', 'a few', 'a little of']),
  mc(18, 'There are ____ cars on the road, so we are in a traffic jam.', ['too many', 'too much', 'a little', 'much']),
  mc(18, 'Only ____ sugar in my coffee, please.', ['a little', 'a few', 'too many', 'many']),
  mc(18, 'There are only ____ tigers left in the wild.', ['a few', 'a little', 'too much', 'much']),
  mc(18, 'She has ____ friends; she is very popular.', ['a lot of', 'a little', 'too much', 'a few of']),
  mt(18, 'Match each quantifier with its use:', [['too much', 'excessive amount of uncountable nouns'], ['too many', 'excessive number of countable nouns'], ['a little', 'small amount of uncountable nouns'], ['a few', 'small number of countable nouns']]),
  sf('define', 18, 'Which quantifier can be used with both countable and uncountable nouns? Give two examples.', '"a lot of" is used with both countable and uncountable nouns. Examples: She has a lot of friends. Can I have a lot of ice cream, please?'),
  tfx(18, 'We say "too much" with countable nouns like cars.', false, 'We say "too many cars" (countable). "Too much" is used with uncountable nouns such as noise and sugar.'),
  mt(20, 'Match each word with its Arabic meaning:', [['headache', 'صداع'], ['toothache', 'ألم الأسنان'], ['earache', 'ألم الأذن'], ['stomach ache', 'ألم المعدة'], ['dentist', 'طبيب الأسنان']]),
  mt(20, 'Match each English word with its Arabic meaning:', [['pills', 'حبوب (أقراص)'], ['advice', 'نصيحة'], ['healthy', 'صحي'], ['sick', 'مريض'], ['medicine', 'دواء']]),
  tfx(20, 'I have an earache and my ear aches mean the same thing.', true),
  sf('other', 20, 'Jameel has an earache. What should he do? Give him advice.', 'He should go to the doctor. He should put the drops in his ear twice a day.'),
  sf('other', 20, 'Ansam has a toothache. Complete the conversation: "What\'s the matter, Ansam?"', 'I\'ve got a toothache. — Oh, dear! You should go to the dentist. — Yes, I will.'),
  mc(18, 'Which food is very good for us (reading report)?', ['fish, fruit and vegetables', 'sweets and crisps', 'cola', 'chocolate bars only']),
  tfx(18, 'We should eat five pieces of fruit and vegetables every day.', true),
  tfx(18, 'It is never all right to eat biscuits or sweets.', false, 'It is all right to eat a few. If we eat too many, we will be unhealthy.'),
  tfx(18, 'Meat and cheese have a lot of fat.', true),
  mc(22, 'I ____ you to help me win this competition.', ['want', 'wants', 'wanting', 'to want']),
  mc(22, 'I want you ____ me.', ['to help', 'help', 'helping', 'helped']),
  fl(22, 'I want ____ ask for help.', 'to'),
  sf('define', 22, 'Why can we never just say "I want"?', 'Because "want" is a transitive verb: it is always followed by a direct object (I want some help.) or an infinitive (I want to ask for help), or pronoun + infinitive with to (I want you to help me).'),
  mc(20, "You don't look well, Noora. — I've got a bad headache. What is the best advice?", ['Take these two pills with some water.', 'Run five miles.', 'Eat more crisps.', 'Stay up late.']),
  pk(17, 'Choose the correct answer (five only).', 5, [
    mc(17, 'He has a cold. He ____ stay at home.', ['should', 'shouldn\'t', 'should to', 'shoulds']),
    mc(18, 'There is ____ salt in this soup.', ['too much', 'too many', 'a few', 'many']),
    mc(18, 'I have ____ apples in my bag.', ['a few', 'a little', 'too much', 'much']),
    mc(17, 'You ____ drink cola every day. It is bad for you.', ["shouldn't", 'should', 'must to', 'shouldn']),
    mc(22, 'My teacher wants me ____ the answer.', ['to find', 'find', 'finding', 'found']),
    mc(20, 'What\'s the matter? — I ____ a stomach ache.', ["have got", 'am got', 'has got', 'having']),
  ]),
];

const U3 = [
  fl(28, 'My mother ____ yoga in the morning.', 'does'),
  fl(28, 'We ____ swimming at the leisure centre.', 'go'),
  fl(28, 'He ____ basketball after school every day.', 'plays'),
  mc(28, 'We use ____ for sports that use a ball and play against another team.', ['play', 'go', 'do', 'make']),
  mc(28, 'We use ____ for sports that end with -ing (swimming, cycling).', ['go', 'play', 'do', 'make']),
  mc(28, 'We use ____ for individual activities like judo and yoga.', ['do', 'go', 'play', 'be']),
  mc(28, 'My father ____ cycling at the weekend.', ['goes', 'does', 'plays', 'go']),
  mc(28, 'She ____ karate in the summer holidays.', ['does', 'goes', 'plays', 'doing']),
  mc(28, 'I ____ tennis with my brother.', ['play', 'go', 'do', 'goes']),
  od(28, "Put the words in order.", ['She', 'plays', 'basketball', 'after', 'school', 'every', 'day']),
  mc(28, "What sports would you like to do? — I'd like to ____ gymnastics.", ['do', 'play', 'go', 'be']),
  sf('other', 28, 'Ask and answer about sports: "What sports would you like to do?"', "I'd like to do gymnastics. And I'd like to go horse riding."),
  mc(29, 'It was a ____ film.', ['great', 'greatly', 'greater', 'greatness']),
  mc(29, 'We walked ____ to the supermarket.', ['quickly', 'quick', 'quicker', 'quickness']),
  mc(29, 'We played really ____ and we won the match.', ['well', 'good', 'goodly', 'best']),
  fl(29, 'I spoke ____ (loud) because there was a lot of noise outside.', 'loudly'),
  tfx(29, 'We usually put the adverb before the noun to describe the noun.', false, 'We use an adjective before the noun (a great film). We usually put the adverb after the verb (walked quickly).'),
  sf('define', 29, 'How do we form most adverbs? Give the irregular adverb of "good".', 'We form most adverbs by adding -ly to the adjective (quick → quickly, loud → loudly). Irregular: good → well.'),
  sf('other', 29, 'Describe a big, scary monster: write a sentence with two adjectives separated by a comma.', 'It was a big, scary monster.'),
  mc(31, 'I ____ hate cheese. Now I love it!', ['used to', 'use to', 'using to', 'was use to']),
  mc(31, 'Did you ____ cry a lot when you were a baby?', ['use to', 'used to', 'using to', 'used']),
  mc(31, "They didn't ____ like their English classes. Now they love them!", ['use to', 'used to', 'using to', 'used']),
  fl(31, 'She ____ to wake up late every morning, but now she gets up before the sun.', 'used'),
  tfx(31, 'Did you used to cry a lot?', false, 'Did you use to cry a lot? (we take off the d from "used" in questions and negatives)'),
  sf('define', 31, 'When do we use "used to"?', 'We use "used to" for things or states that happened in the past but do not happen now, such as old habits and routines. Example: I used to take photos with a camera, but now I use my phone.'),
  sf('other', 31, 'Write three sentences about what you used to do when you were young.', 'I used to play with toys. I used to go to bed early. I used to be afraid of the dark.'),
  mc(33, 'Football is ____ than tennis in my country.', ['more popular', 'popularer', 'most popular', 'popular']),
  mc(33, 'He runs ____ than me.', ['faster', 'fastest', 'more fast', 'fast']),
  mc(33, 'Good → better. The comparative of "good" is:', ['better', 'gooder', 'more good', 'best']),
  mt(28, 'Match each sport with the verb we use:', [['judo', 'do'], ['swimming', 'go'], ['football', 'play'], ['karate', 'does (he/she)']]),
  mt(28, 'Match each word with its Arabic meaning:', [['swimming', 'السباحة'], ['horse riding', 'ركوب الخيل'], ['gymnastics', 'الجمباز'], ['volleyball', 'الكرة الطائرة'], ['cycling', 'ركوب الدراجات']]),
  pk(28, 'Choose the correct answer (five only).', 5, [
    mc(28, 'We ____ judo on Fridays.', ['do', 'go', 'play', 'goes']),
    mc(28, 'They ____ football in the park.', ['play', 'do', 'go', 'does']),
    mc(28, 'He ____ running every morning.', ['goes', 'does', 'plays', 'go']),
    mc(29, 'She sings very ____.', ['beautifully', 'beautiful', 'more beautiful', 'beauty']),
    mc(31, 'I ____ live in Mosul, but now I live in Baghdad.', ['used to', 'use to', 'using to', 'am used']),
    mc(33, 'Swimming is ____ than running for me.', ['easier', 'easy', 'more easy', 'easiest']),
  ]),
];

const U4 = [
  sf('list', 43, 'What are the two Listening tips in Unit 4?', 'Listening tip 1: Look and listen for clues (in the title, the pictures, the questions, or in the text itself). Listening tip 2: Keep listening! If you do not understand a word or miss something, keep listening; perhaps you can guess the word.'),
  mc(43, 'You do not understand a word in a listening text. What should you do?', ['Keep listening', 'Stop the recording', 'Leave the room', 'Close your book']),
  sf('list', 44, 'Give two reading tips from Unit 4.', 'Before you read, look at the title and ask yourself: What do I know about this topic? Read the questions carefully and decide what kind of information you need. Don\'t stop at words you don\'t know, and look for topic sentences.'),
  mc(44, 'What should you do before you start reading a text?', ['Look at the title and think about what you know', 'Read the last line only', 'Translate every word', 'Close the book']),
  mc(44, 'For general meaning, you should:', ['read the whole text quickly', 'read one word only', 'stop at every new word', 'copy the text']),
  mc(44, 'If you find a new word while reading, you should:', ["not stop at it, and look for topic sentences", 'stop reading', 'throw the book', 'ask the teacher at once']),
  mc(45, "I like my ____ stories. (one friend)", ["friend's", "friends'", 'friends', 'friend']),
  mc(45, 'We ____ to the mosque on Fridays. (go / goes)', ['go', 'goes', 'going', 'went to going']),
  mc(45, 'You ____ eat too many sweets. They are bad for your teeth.', ["shouldn't", 'should', 'must to', 'shoulds']),
  fl(45, 'I have lived here ____ five years.', 'for'),
  mc(45, 'Review: He enjoys ____ in the river.', ['swimming', 'swim', 'to swam', 'swum']),
  mc(46, 'Review: There are ____ books on the desk. (countable)', ['a few', 'a little', 'too much', 'much']),
  mc(46, 'Review: She ____ wake up late, but now she gets up early.', ['used to', 'use to', 'using to', 'uses to']),
  fl(46, 'Review: They ____ (play) football when it started to rain.', 'were playing'),
  pk(43, 'Write True or False for five statements only.', 5, [
    tfx(43, 'In a listening text, you should keep listening even if you miss a word.', true),
    tfx(43, 'The title and pictures can give you clues in a listening text.', true),
    tfx(44, 'You should stop reading when you find an unknown word.', false, 'Do not stop at words you do not know.'),
    tfx(44, 'Before you read you should look at the title.', true),
    tfx(44, 'To find general meaning you read one word only.', false, 'To find general meaning, read the whole text quickly.'),
    tfx(44, 'Topic sentences can help you understand a paragraph.', true),
  ]),
];

const U5 = [
  mc(48, 'Arabic ____ in Iraq. (speak)', ['is spoken', 'speaks', 'spoke', 'is speaking']),
  mc(48, "Spanish ____ spoken in Iraq.", ["isn't", "doesn't", "don't", 'not is']),
  fl(48, 'The pyramids in Egypt ____ (build) around 4,500 years ago.', 'were built'),
  fl(48, 'The pyramids ____ built by aliens. (negative)', "weren't", ["were not"]),
  mc(48, 'When ____ the pyramids in Egypt built?', ['were', 'was', 'did', 'are']),
  od(48, 'Make a passive question:', ['What', 'is', 'the', 'language', 'spoken', 'in', 'Iraq']),
  sf('define', 48, 'How do we form the passive? Give an example in the present and in the past.', 'We form the passive with be + past participle. Present: Arabic is spoken in Iraq. Past: The pyramids were built about 4,500 years ago.'),
  sf('diff', 48, 'What is the difference between an active and a passive sentence?', 'In an active sentence the subject does the action (The teacher cleaned the classroom). In a passive sentence the focus is on what happens to the subject and it is not important who does the action (The classroom was cleaned).'),
  mt(49, 'Match each verb with its past participle:', [['build', 'built'], ['eat', 'eaten'], ['speak', 'spoken'], ['steal', 'stolen'], ['write', 'written']]),
  mt(49, 'Match each verb with its past simple:', [['eat', 'ate'], ['speak', 'spoke'], ['steal', 'stole'], ['write', 'wrote'], ['think', 'thought']]),
  mc(49, 'The teacher cleaned the classroom. (passive)', ['The classroom was cleaned by the teacher.', 'The classroom is cleaned the teacher.', 'The classroom cleaned the teacher.', 'The teacher was cleaned.']),
  mc(50, 'Mobile phones ____ be used when the plane is on the ground.', ['can', 'cans', 'could to', 'are can']),
  tfx(50, 'The passive with can is formed with can + be + past participle.', true),
  od(50, 'Make a passive question with can:', ['Can', 'mobile', 'phones', 'be', 'used', 'on', 'the', 'plane']),
  mc(50, 'The negative of "Mobile phones can be used" is:', ['Mobile phones cannot be used.', 'Mobile phones not can be used.', 'Mobile phones can not used.', 'Mobile phones cannot used.']),
  mc(5, 'The word "report" in "A reporter" is a:', ['noun', 'verb', 'adjective', 'preposition']),
  mt(53, 'Match each part of speech with an example:', [['noun', 'school'], ['verb', 'run'], ['adjective', 'big'], ['adverb', 'quickly']]),
  fl(53, 'The word "quickly" is an ____.', 'adverb'),
  sf('define', 52, 'When do we use the past passive?', 'We use the past passive when it is not important to say who or what did an action in the past. Example: The pyramids were built about 4,500 years ago.'),
  sf('other', 52, 'Change to passive: "People speak Arabic in Iraq."', 'Arabic is spoken in Iraq.'),
  sf('other', 55, 'Write a question and an answer for a telephone call asking for information.', 'Can I speak to Mr Ali, please? — I\'m sorry, he is not here. Can I take a message?'),
  pk(48, 'Choose the correct answer (five only).', 5, [
    mc(48, 'English ____ in many countries.', ['is spoken', 'speaks', 'speaking', 'spoke']),
    mc(48, 'The book ____ by a famous writer.', ['was written', 'wrote', 'is write', 'writes']),
    mc(49, 'The past participle of "steal" is:', ['stolen', 'stole', 'stealed', 'stealing']),
    mc(49, 'The past simple of "eat" is:', ['ate', 'eaten', 'eated', 'eating']),
    mc(50, 'Dogs ____ be taken into the shop. (not permitted)', ['cannot', 'can not to', 'cans not', 'can\'t to']),
    mc(48, 'These cars ____ in Japan.', ['are made', 'make', 'is made', 'makes']),
  ]),
];

const U6 = [
  mc(60, 'I ____ going to be a doctor.', ['am', 'is', 'are', 'be']),
  mc(60, 'She is going to ____ an architect.', ['be', 'is', 'being', 'been']),
  fl(60, "He's not ____ to study English at university.", 'going'),
  od(60, 'Make a question about the future:', ['Are', 'you', 'going', 'to', 'be', 'an', 'architect']),
  tfx(60, 'I\'m going to write books when I will finish school.', false, 'I\'m going to write books when I finish school. (we use the present simple after "when")'),
  mc(61, 'What is she going to be when she ____ up?', ['grows', 'will grow', 'is growing', 'grow']),
  mc(61, 'I\'m going to study French when I ____ to university.', ['go', 'will go', 'am going', 'went']),
  sf('define', 61, 'When do we use "be going to" with "when"?', 'We use it to talk about a certain event that will happen at a point in the future. After "when" we use the present simple. Example: I\'m going to study French when I go to university.'),
  mc(61, "I'm good ____ English. I got 100% on my spelling test.", ['at', 'in', 'on', 'for']),
  fl(61, "I'm not good at ____ (run). I can't run very fast.", 'running'),
  od(61, 'Make a question:', ['Are', 'the', 'art', 'students', 'good', 'at', 'drawing']),
  sf('other', 61, 'Write two sentences about things you are good at and not good at.', "I'm good at drawing. I'm not good at playing football."),
  mt(60, 'Match each job with what the person does:', [['pilot', 'flies a plane'], ['architect', 'designs buildings'], ['mechanic', 'repairs cars'], ['businesswoman', 'runs a business'], ['engineer', 'designs, builds or repairs machines, roads and bridges']]),
  mt(60, 'Match each job with its Arabic meaning:', [['doctor', 'طبيب'], ['pilot', 'طيار'], ['engineer', 'مهندس'], ['firefighter', 'رجل إطفاء'], ['architect', 'مهندس معماري']]),
  mc(60, 'She is ____ architect.', ['an', 'a', 'the', 'one of']),
  mc(60, 'He is ____ pilot.', ['a', 'an', 'the', 'any']),
  mt(61, 'Match each word with its meaning:', [['hard-working', "the opposite of 'lazy'"], ['clever', 'quick to learn and understand'], ['subjects', 'things you learn at school'], ['university', 'a place to study'], ['to study', 'to spend time learning about something']]),
  tfx(61, 'Dr Salwa works in a hospital and takes care of sick people.', true),
  sf('other', 61, 'Write about your future job using "be going to".', 'I\'m going to be a teacher. I\'m going to study at university for four years. I\'m going to help children learn.'),
  sf('other', 61, 'Make a question: "She works in a hospital."', 'Where does she work?'),
  od(61, 'Make a question about the future:', ['What', 'are', 'you', 'going', 'to', 'study']),
  mc(62, 'Firefighter Mazin arrived at the fire station yesterday morning. Which tense is this?', ['past simple', 'present simple', 'future', 'present perfect']),
  pk(60, 'Choose the correct answer (five only).', 5, [
    mc(60, 'My brother ____ going to be an engineer.', ['is', 'am', 'are', 'be']),
    mc(60, 'They ____ going to visit us next week.', ['are', 'is', 'am', 'be']),
    mc(61, 'She is good at ____.', ['swimming', 'swim', 'to swam', 'swum']),
    mc(61, 'He is not good ____ maths.', ['at', 'in', 'to', 'of']),
    mc(60, 'A pilot ____ a plane.', ['flies', 'fly', 'flying', 'flew']),
    mc(60, 'He wants to be ____ doctor.', ['a', 'an', 'the', 'one']),
  ]),
];

const U7 = [
  mc(71, 'You ____ throw litter. Always put it in the bin.', ["mustn't", 'must', "shouldn't to", 'must to']),
  mc(71, 'You ____ write that down before you forget what she said.', ['should', 'must to', 'may to', 'shoulds']),
  fl(71, 'We ____ change our habits to reduce the effects of climate change.', 'must'),
  sf('diff', 71, 'What is the difference between "should" and "must"?', 'We use "should" to give advice (You should write that down). We use "must" to talk about rules and obligations (We must change our habits; You mustn\'t throw litter). Both are followed by the infinitive without "to".'),
  tfx(71, 'We say "You must to go now".', false, 'You must go now. (must + infinitive without "to")'),
  mc(72, 'If we plant thousands of trees, we ____ turn parts of the desert into green areas.', ['might', 'mustn\'t', 'shouldn\'t', 'doesn\'t']),
  sf('define', 72, 'When do we use "may" and "might"?', 'We use may and might to talk about something that we think is possible but we are not sure about. Might is less certain than may. They are followed by the infinitive without "to". Example: We may/might not reduce global temperatures.'),
  tfx(72, 'We use may and might to talk about something that is certain.', false, 'We use them for something possible but not sure. Might is less certain than may.'),
  tfx(72, 'It is not common to use "may" in a question.', true),
  od(72, 'Make a sentence about a possibility:', ['We', 'may', 'turn', 'the', 'desert', 'green']),
  mt(71, 'Match each word with its Arabic meaning:', [['litter', 'قمامة ملقاة'], ['desert', 'صحراء'], ['climate change', 'تغير المناخ'], ['reduce', 'يقلل'], ['recycle', 'يعيد التدوير']]),
  mt(71, 'Match each word with its Arabic meaning:', [['pollution', 'تلوث'], ['temperature', 'درجة الحرارة'], ['environment', 'بيئة'], ['plant (verb)', 'يزرع'], ['bin', 'سلة المهملات']]),
  mc(73, "I'll help you carry the bag. This sentence is:", ['an offer', 'a rule', 'a question', 'an order']),
  sf('other', 73, 'Make an offer to help a friend who has too many books to carry.', "I'll help you carry them. Let me carry some of the books."),
  mc(73, 'Agree: "We should plant more trees." — I ____.', ['agree', 'agrees', 'agreeing', 'agreed to']),
  sf('list', 74, 'Write three pieces of advice about protecting the environment. Use "should".', 'We should plant more trees. We should recycle paper and plastic. We shouldn\'t throw litter in the streets.'),
  sf('other', 74, 'Write two rules for your school using "must" and "mustn\'t".', 'We must wear our uniform. We mustn\'t run in the corridors.'),
  mc(75, 'Headlines often leave out:', ['verbs and articles', 'nouns', 'adjectives', 'names']),
  sf('other', 76, 'Write a for-and-against sentence about using plastic bags.', 'For: plastic bags are cheap and strong. Against: they cause pollution and harm animals.'),
  pk(71, 'Choose the correct answer (five only).', 5, [
    mc(71, 'Students ____ be quiet in the library. (rule)', ['must', 'may', 'might', 'shouldn\'t']),
    mc(71, 'You ____ eat too much sugar. (advice)', ["shouldn't", 'mustn\'t to', 'may to', 'must to']),
    mc(72, 'It ____ rain tomorrow. (possible, not sure)', ['might', 'must', 'should', 'will to']),
    mc(71, 'We ____ leave rubbish in the street. (rule)', ["mustn't", 'must', 'might', 'may to']),
    mc(72, 'We ____ not win the match. (possible)', ['may', 'must', 'should', 'cannot to']),
    mc(71, 'You ____ see a doctor about that cough. (advice)', ['should', 'mustn\'t', 'might not to', 'must to']),
  ]),
];

const U8 = [
  mc(86, 'Review: The apostrophe in "my sisters\' friend" shows that:', ['there is more than one sister', 'there is one sister', 'the friend is plural', 'it is a question']),
  mc(86, 'Review: She ____ a doctor when she grows up.', ['is going to be', 'goes to be', 'is going be', 'will going to be']),
  mc(86, 'Review: English ____ in many countries.', ['is spoken', 'speaks', 'spoke', 'is speaking']),
  mc(86, 'Review: You ____ stay up late. You have an exam tomorrow.', ["shouldn't", 'mustn\'t to', 'should to', 'may to']),
  fl(86, 'Review: She has been asleep ____ she got home from school.', 'since'),
  mc(87, 'Review: There are ____ people in the room. (a large number)', ['a lot of', 'a little', 'much', 'too much']),
  mc(87, 'Review: He ____ football after school every day.', ['plays', 'does', 'goes', 'play']),
  tfx(87, 'We say "I am good at swim".', false, 'I am good at swimming. (good at + noun or -ing)'),
  sf('other', 87, 'Write a short paragraph (4 sentences) about your future job.', 'I\'m going to be a doctor. I\'m going to study medicine at university. I\'m good at science and I like helping people. I\'m going to work in a hospital.'),
];

export const ENG = {
  id: 'eng', subject: 'اللغة الإنجليزية', title: 'اللغة الإنجليزية: English for Iraq',
  chapters: [
    {
      id: 'u1', semester: 1, title: 'Unit 1: A school magazine', pages: [4, 16],
      summary: {
        intro: 'في هذه الوحدة تتعلم الملكية بـ \'s، والفعل بعد like، و who، و for / since، والماضي البسيط والماضي المستمر، وتقديم الاقتراحات.',
        sections: [
          { h: "Possessive 's (الملكية)", body: "نستعمل 's لنقول إن شيئاً يعود لشخص أو شيء. مع المفرد تأتي الفاصلة العليا قبل الـ s: my sister's friend (أخت واحدة). ومع الجمع المنتظم تأتي بعد الـ s: my sisters' friend (أكثر من أخت). ومع الجمع الشاذ تأتي قبل الـ s: the children's father. ومن الجموع الشاذة: child - children، woman - women، man - men، person - people." },
          { h: 'like / enjoy + noun أو -ing', body: 'بعد like نأتي باسم أو بالفعل مع -ing أو بصفة واسم: I like football. She likes cooking. He likes complicated games. ومثلها: avoid، enjoy، hate، dislike، finish، start. وفي المفرد الغائب نضيف s: He likes running.' },
          { h: 'for و since', body: 'for + مدة زمنية (two weeks, ten years): I have lived in Basra for ten years. since + وقت محدد أو حدث بدأ في الماضي (2015, I was born): I have lived in Basra since I was born.' },
          { h: 'who (defining relative)', body: 'نستعمل who للأشخاص لنعرّف الاسم: A reporter is a person who writes news stories. The boy who is standing there is my brother.' },
          { h: 'الماضي المستمر والبسيط', body: 'الماضي المستمر (was/were + verb-ing) لفعل طويل كان جارياً، والماضي البسيط لفعل قصير قطعه: I was watching TV when the phone rang. While we were playing football, it started to rain.' },
          { h: 'الاقتراحات (Functions)', body: "Let's have articles about the school. Why don't we interview the headmaster? ونعبر عن الأفضلية: I like... / I'd like to..." },
          { h: 'مفردات مهمة', body: 'article = مقال، cover = غلاف، edit = يحرر، editor = محرر، print = يطبع، printer = طابعة / طابع، report = يكتب تقريراً، reporter = مراسل، photographer = مصور، magazine = مجلة، project = مشروع.' },
        ],
        definitions: [
          { term: 'article', def: 'a piece of writing in a newspaper or magazine (مقال).' },
          { term: 'cover', def: 'the outside of a book or magazine (غلاف).' },
          { term: 'edit', def: 'to check and correct a piece of writing (يحرر).' },
          { term: 'print', def: 'to put words or pictures on paper with a machine (يطبع).' },
        ],
      },
    },
    {
      id: 'u2', semester: 1, title: 'Unit 2: Healthy lifestyle', pages: [17, 27],
      summary: {
        intro: 'تتعلم إعطاء النصيحة بـ should، والكميات (too much / too many / a little / a few / a lot of)، والفعل want، والأوجاع والأمراض.',
        sections: [
          { h: 'should / shouldn\'t', body: 'نستعملهما لإعطاء النصيحة: should لما نراه فكرة جيدة، و shouldn\'t لما نراه فكرة سيئة. يتبعهما المصدر بلا to: You should eat fruit. You shouldn\'t stay up late. She should ask for help.' },
          { h: 'الكميات', body: 'too much + اسم غير معدود (بكمية زائدة): There\'s too much noise. too many + اسم معدود (بعدد زائد): There are too many cars. a little + غير معدود (كمية قليلة): a little sugar. a few + معدود (عدد قليل): a few tigers. a lot of + المعدود وغير المعدود: a lot of friends / a lot of ice cream.' },
          { h: 'want', body: 'want فعل متعدٍّ فلا نقول I want وحدها: I want some help. I want to ask for help. I want you to help me win this competition (want + ضمير + to + مصدر).' },
          { h: 'الأوجاع والنصائح', body: 'I\'ve got a headache = My head aches. toothache (ألم الأسنان)، earache (ألم الأذن)، stomach ache (ألم المعدة). المحادثة: What\'s the matter? — I\'ve got a toothache. — You should go to the dentist.' },
          { h: 'الغذاء الصحي (من تقرير الممرضة)', body: 'السمك والفواكه والخضر مفيدة لنا ويجب أن نأكل خمس حصص من الفواكه والخضر يومياً ونشرب كثيراً من الماء. اللحم والجبن فيهما دهون كثيرة فيؤكلان بقدر. لا بأس بقليل من البسكويت والحلوى، أما الإكثار فيضر: a little sugar is all right but too much is bad for you.' },
          { h: 'مفردات مهمة', body: 'headache = صداع، toothache = ألم الأسنان، earache = ألم الأذن، stomach ache = ألم المعدة، dentist = طبيب الأسنان، doctor = طبيب، pills = حبوب، drops = قطرة، advice = نصيحة، healthy = صحي، unhealthy = غير صحي، fat = دهون، salt = ملح، sugar = سكر.' },
        ],
        definitions: [
          { term: 'should', def: 'Used to give advice; followed by the infinitive without to.' },
          { term: 'too much', def: 'Excessive amount with uncountable nouns.' },
          { term: 'too many', def: 'Excessive number with countable nouns.' },
        ],
      },
    },
    {
      id: 'u3', semester: 1, title: 'Unit 3: Sports', pages: [28, 42],
      summary: {
        intro: 'تتعلم استعمال do / go / play مع الرياضات، والأوصاف (adjectives / adverbs)، و used to، والمقارنة.',
        sections: [
          { h: 'do و go و play مع الرياضات', body: 'do للأنشطة الفردية: do judo, do yoga, do karate (He/She does). go للأنشطة التي تنتهي بـ -ing: go swimming, go cycling, go running (He/She goes). play للألعاب بالكرة ضد فريق: play football, play tennis, play basketball (He/She plays).' },
          { h: 'التفضيلات والقدرات', body: "What sports would you like to do? — I'd like to do gymnastics. And I'd like to go horse riding. How good are you at ...? I want to learn how to ..." },
          { h: 'الصفة والظرف', body: 'الصفة تصف الاسم وتأتي قبله: a great film، a big, scary monster (نفصل الصفات بفاصلة). والظرف يصف الفعل ويأتي غالباً بعده، ونكوّنه بإضافة -ly: walked quickly, spoke loudly. ومن الشواذ: good ← well (We played really well).' },
          { h: 'used to', body: 'لعادات وأحوال حدثت في الماضي ولا تحدث الآن: I used to hate cheese. Now I love it! وفي النفي والسؤال نحذف d: They didn\'t use to like English. Did you use to cry a lot?' },
          { h: 'المقارنة', body: 'الصفة القصيرة + er (fast ← faster)، والطويلة more + صفة (more popular)، والشاذة good ← better. والظرف: He runs faster than me.' },
          { h: 'مفردات مهمة', body: 'swimming = السباحة، horse riding = ركوب الخيل، gymnastics = الجمباز، volleyball = الكرة الطائرة، cycling = ركوب الدراجات، judo / karate / yoga، leisure centre = مركز ترفيه، sports centre = مركز رياضي.' },
        ],
        definitions: [
          { term: 'used to', def: 'Describes old habits or states that happened in the past but do not happen now.' },
          { term: 'adverb', def: 'A word that describes an action; most are formed by adding -ly to an adjective.' },
        ],
      },
    },
    {
      id: 'u4', semester: 1, title: 'Unit 4: Listening and reading skills (Review)', pages: [43, 46],
      summary: {
        intro: 'وحدة مراجعة تتعلم فيها مهارات الاستماع والقراءة، وتراجع قواعد الوحدات الثلاث الأولى.',
        sections: [
          { h: 'نصائح الاستماع', body: 'Tip 1: Look and listen for clues (ابحث عن القرائن في العنوان والصور والأسئلة، وإلا ففي النص نفسه). Tip 2: Keep listening! إذا لم تفهم كلمة أو فاتك شيء فاستمر في الاستماع، فقد تخمن الكلمة وقد لا تحتاج إلى معناها.' },
          { h: 'نصائح القراءة', body: 'قبل القراءة انظر إلى العنوان واسأل: ماذا أعرف عن هذا الموضوع؟ اقرأ السؤال بعناية وحدد نوع المعلومة المطلوبة؛ وللمعنى العام اقرأ النص كله بسرعة. ولا تتوقف عند الكلمات الجديدة بل ابحث عن الجمل الرئيسة (topic sentences).' },
          { h: 'مراجعة القواعد', body: "الملكية 's، و like + -ing، و for/since، و should/shouldn't، والكميات، و do/go/play، و used to، والصفة والظرف." },
        ],
        definitions: [
          { term: 'topic sentence', def: 'The sentence that gives the main idea of a paragraph.' },
        ],
      },
    },
    {
      id: 'u5', semester: 2, title: 'Unit 5: Getting and sending information', pages: [47, 59],
      summary: {
        intro: 'تتعلم المبني للمعلوم والمبني للمجهول في المضارع والماضي، ومع can، وأقسام الكلام، والمكالمات الهاتفية.',
        sections: [
          { h: 'المبني للمعلوم (Active)', body: 'subject + verb + object: The teacher cleaned the classroom. He does his homework. نقول فيه من يفعل الفعل. وفي الماضي: negatives بـ did not + المضارع البسيط، والأسئلة بـ was/were.' },
          { h: 'المبني للمجهول (Passive)', body: 'be + اسم المفعول (past participle). الحاضر: Arabic is spoken in Iraq. Spanish isn\'t spoken in Iraq. What is the language spoken in Iraq? الماضي: was/were + past participle: The pyramids in Egypt were built around 4,500 years ago. The pyramids weren\'t built by aliens. When were the pyramids built? نستعمله عندما يهمنا ما حدث لا من فعله.' },
          { h: 'المجهول مع can', body: 'can + be + past participle: Mobile phones can be used when the plane is on the ground. النفي: cannot be used. السؤال: Can mobile phones be used...? ويعبر عن الإمكان أو السماح.' },
          { h: 'الأفعال الشاذة', body: 'build - built - built، eat - ate - eaten، speak - spoke - spoken، steal - stole - stolen، think - thought - thought، write - wrote - written، والمنتظمة: clean - cleaned، fix - fixed، invent - invented، use - used.' },
          { h: 'أقسام الكلام والمكالمات', body: 'noun (school)، verb (run)، adjective (big)، adverb (quickly). في القاموس: (n.) = noun، (v.) = verb. ومن المكالمات: Can I speak to Mr Ali, please? — I\'m sorry, he is not here.' },
        ],
        definitions: [
          { term: 'passive', def: 'be + past participle; used when the action is more important than who does it.' },
          { term: 'past participle', def: 'The third form of the verb (built, eaten, spoken).' },
        ],
      },
    },
    {
      id: 'u6', semester: 2, title: 'Unit 6: Jobs', pages: [60, 70],
      summary: {
        intro: 'تتعلم الحديث عن الوظائف، والمستقبل بـ be going to، والتعبير عن القدرة بـ be good at، والمستقبل مع when.',
        sections: [
          { h: 'be going to + infinitive', body: "للمستقبل عندما نكون متأكدين: I'm going to be a doctor. النفي: I'm not going to be an architect. السؤال: Are you going to be an architect?" },
          { h: 'be good at / not good at', body: "I'm good at English. I'm not good at football. Is she good at art? ومع الفعل نستعمل -ing: I'm good at running. My little brother is not good at playing computer games." },
          { h: 'be going to مع when', body: "بعد when نستعمل المضارع البسيط: I'm going to write books when I finish school. What is she going to be when she grows up? My brother isn't going to study English when he goes to university." },
          { h: 'الوظائف', body: 'businesswoman (تدير عملاً)، pilot (يقود طائرة)، architect (يصمم المباني)، mechanic (يصلح السيارات)، engineer (يصمم أو يبني أو يصلح الآلات والطرق والجسور)، shop assistant (بائع)، firefighter (رجل إطفاء، عمله خطير)، doctor (يعتني بالمرضى). نستعمل a أو an قبل الوظيفة: She is an architect. He is a pilot.' },
          { h: 'كلمات من نص الدكتورة سلوى', body: "hard-working = مجتهد (عكس lazy)، clever = ذكي سريع الفهم، subjects = المواد الدراسية، university / college = مكان الدراسة، to study = يدرس." },
        ],
        definitions: [
          { term: 'be going to', def: 'Used to talk about the future when we feel sure something will happen.' },
          { term: 'hard-working', def: "The opposite of 'lazy'." },
        ],
      },
    },
    {
      id: 'u7', semester: 2, title: 'Unit 7: The world around us', pages: [71, 85],
      summary: {
        intro: 'تتعلم should و must للنصيحة والواجب، و may و might للاحتمال، وتقديم العروض، والعناوين الصحفية، والبيئة.',
        sections: [
          { h: 'should و must', body: 'يتبعهما المصدر بلا to. should للنصيحة: You should write that down before you forget. You shouldn\'t eat that. و must للقواعد والواجبات: We must change our habits to reduce the effects of climate change. You mustn\'t throw litter. الأسئلة: What should I do? Must you do your homework?' },
          { h: 'may و might', body: 'للاحتمال في الحاضر والمستقبل عندما لا نكون متأكدين، و might أقل يقيناً من may: If we plant thousands of trees, we may/might turn parts of the desert into green areas. We may/might not reduce global temperatures. ولا يشيع may في الأسئلة.' },
          { h: 'will للعروض', body: "I'll help you carry the bag. ونتفق ونختلف: I agree / I disagree." },
          { h: 'العناوين الصحفية', body: 'تحذف من العناوين الأفعال وأدوات التعريف، مثل: Cleaner streets.' },
          { h: 'مفردات البيئة', body: 'litter = قمامة ملقاة، desert = صحراء، climate change = تغير المناخ، reduce = يقلل، recycle = يعيد التدوير، pollution = تلوث، temperature = درجة الحرارة، environment = بيئة، plant = يزرع.' },
        ],
        definitions: [
          { term: 'must', def: 'Used to talk about rules and obligations.' },
          { term: 'might', def: 'Used for possibility; less certain than may.' },
        ],
      },
    },
    {
      id: 'u8', semester: 2, title: 'Unit 8: Review of Units 5 to 7', pages: [86, 109],
      summary: {
        intro: 'مراجعة شاملة لقواعد الوحدات الخامسة والسادسة والسابعة وما قبلها.',
        sections: [
          { h: 'قائمة المراجعة', body: 'المبني للمجهول (is/was + past participle)، و be going to + infinitive، و be good at + -ing، و should / must / may / might، و for / since، والكميات، والملكية، و used to، وتراكيب الأسئلة.' },
          { h: 'كتابة فقرة', body: 'اكتب فقرة قصيرة عن وظيفتك المستقبلية: I\'m going to be a doctor. I\'m going to study medicine at university. I\'m good at science.' },
        ],
        definitions: [],
      },
    },
  ],
  questions: [
    ...assign(1, [...U1, ...((ENG_X.u1 || {}).qs || [])]), ...assign(2, [...U2, ...((ENG_X.u2 || {}).qs || [])]), ...assign(3, [...U3, ...((ENG_X.u3 || {}).qs || [])]), ...assign(4, [...U4, ...((ENG_X.u4 || {}).qs || [])]),
    ...assign(5, [...U5, ...((ENG_X.u5 || {}).qs || [])]), ...assign(6, [...U6, ...((ENG_X.u6 || {}).qs || [])]), ...assign(7, [...U7, ...((ENG_X.u7 || {}).qs || [])]), ...assign(8, [...U8, ...((ENG_X.u8 || {}).qs || [])]),
  ],
};

// إضافات المرحلة المتوسطة: أهداف وتذكير وقاعدة في سياق قبل الشرح، ونموذج كتابة ومثال تحويل وأخطاء شائعة وخلاصة بعده.
ENG.chapters.forEach((c) => {
  const x = ENG_X[c.id];
  if (!x || !c.summary) return;
  c.summary = { ...c.summary, sections: [...(x.before || []), ...c.summary.sections, ...(x.after || [])] };
});
