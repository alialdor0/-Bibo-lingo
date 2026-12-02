# الملفات الناقصة في هذا الأرشيف

كل الملفات التي وصلتني موجودة في الأرشيف. الملفات التالية يطلبها التطبيق ولا توجد عندي (غالباً هي في مستودعك على GitHub).
بدونها يفشل التجميع (Metro) ويفشل فحص `check-imports` في GitHub Actions. ويمكنك التأكد في أي وقت بالأمر
`node tools/check-imports.mjs` فهو يطبع الناقص بالضبط.

## الناقص: 6 ملفات بيانات (بمساراتها بعد التنظيم في مجلدات الصفوف)
| المسار | ما يُصدَّر منه | يستورده |
|---|---|---|
| `data/books/m2/m2-ethics.js` | `ETH` (كتاب التربية الأخلاقية وأسئلته) | `data/books/index.js` |
| `data/books/m2/m2-computer.js` | `COMP` (كتاب الحاسوب وأسئلته) | `data/books/index.js` |
| `data/books/m2/m2-chemistry.js` | `CHEM` (كتاب الكيمياء وأسئلته) | `data/books/index.js` |
| `data/books/p5/p5-arabic-summaries.js` | `P5_AR_SUMMARIES` | `data/books/p5/p5-arabic.js` |
| `data/books/p5/p5-english-summaries.js` | `P5_EN_SUMMARIES` | `data/books/p5/p5-english.js` |
| `data/books/p5/p5-science-summaries.js` | `P5_SCI_SUMMARIES` | `data/books/p5/p5-science.js` |

- كتب `m2-ethics` و`m2-computer` و`m2-chemistry` تستورد ملخصاتها من `m2-ethics-summaries.js` و`m2-computer-summaries.js` و`m2-chemistry-summaries.js` (وهي موجودة الآن).
- صيغة الملخصات: كائن مفاتيحه معرّفات الأبواب (`c1`, `c2`...) وقيمته `{ intro, sections: [{ h, body }] }` كما في `p5/p5-mathex-summaries.js`.
- إن كانت هذه الملفات في مستودعك بمساراتها القديمة (مسطحة في `data/books/`) فلا حاجة لنقلها يدوياً: شغّل **Reorganize books by grade** وتنتقل وتُصلَح استيراداتها.

## ما استلمته من books.zip وكيف سمّيته
| الأصل | الاسم الذي أعطيته |
|---|---|
| `p5-arabic.js` | كما هو → `p5/p5-arabic.js` |
| `p5-science.js` | كما هو → `p5/p5-science.js` |
| ملف يبدأ بـ `export const P5_MEX` | `p5/p5-mathex.js` |
| ملف يبدأ بـ `export const ETH_SUMMARIES` | `m2/m2-ethics-summaries.js` |
| ملف يبدأ بـ `export const COMP_SUMMARIES` | `m2/m2-computer-summaries.js` |
| ملف يبدأ بـ `export const CHEM_SUMMARIES` | `m2/m2-chemistry-summaries.js` |
| `LIT` و`PROSE` و`SAMPLE_BOOKS` و`P5_MEX_SUMMARIES` | مطابقة تماماً لما عندي (`m2-arabic-lit` و`m2-arabic-prose` و`sample` و`p5-mathex-summaries`)، فلم تتغير |
| `index.js` و`p5-english.js` و`p5-math.js` و`p5-mathex-summaries.js` | مطابقة لما عندي |

الملفات التي وصلت بامتداد `.md` هي ملفات `.js` حُفظت بهذا الامتداد وبمسافتين زائدتين في آخر كل سطر. حذفت المسافات ولم أغيّر شيئاً من المحتوى.

## ما ليس ملف بيانات ولم يصلني (للعلم)
- `package-lock.json`: يولّده سير العمل «Generate lockfile».
- `books/<الصف>/*.pdf` وما يُولَّد في `data/pdfbooks`: تُحوَّل أثناء البناء.
- `.gitignore` إن وُجد عندك.
- في `app.json` لا يوجد `icon` ولا `splash`: أحتاج صورة مربعة 1024×1024.
