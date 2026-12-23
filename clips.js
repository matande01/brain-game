// written by scripts/build-game-audio.py: every line was cut from a published episode
const CLIPS = {
"coffee1": {
"who": "main",
"text": "יש ג'וקים במכונת הקפה שלכם.",
"dur": 2.1
},
"coffee2": {
"who": "skeptic",
"text": "שטויות. אני שותה ממנה כל בוקר.",
"dur": 2.25
},
"coffee3": {
"who": "roach",
"text": "והקפה כלול בחדר.",
"dur": 1.52
},
"paprika1": {
"who": "main",
"text": "פפריקה. הצנצנת הפתוחה.",
"dur": 1.52
},
"paprika2": {
"who": "skeptic",
"text": "אני מחכה. אני רואה פפריקה.",
"dur": 1.75
},
"paprika3": {
"who": "beetle",
"text": "ערב טוב. אני פה מהסופר.",
"dur": 1.64
},
"ants1": {
"who": "main",
"text": "יש נמלים במטבח? אל תרססו אותן.",
"dur": 2.22
},
"ants2": {
"who": "ant",
"text": "מותק, הבאתי ארוחה. אוי.",
"dur": 1.5
},
"ants3": {
"who": "ant",
"text": "רגע, איפה המטבח?!",
"dur": 1.23
},
"sushi1": {
"who": "skeptic",
"text": "בטח שלא, אני קונה רק טרי.",
"dur": 1.93
},
"sushi2": {
"who": "main",
"text": "טרי? בדיוק זאת הבעיה.",
"dur": 1.6
},
"sushi3": {
"who": "worm",
"text": "ואני שונא קור.",
"dur": 2.19
},
"pack1": {
"who": "main",
"text": "הזמנתם משלוח? הבאתם ג'וקים.",
"dur": 1.96
},
"pack2": {
"who": "bossRoach",
"text": "ואני בהריון. עם ארבעים.",
"dur": 2.4
},
"pack3": {
"who": "main",
"text": "לא בכל קרטון יש. אבל ג'וקית אחת מספיקה.",
"dur": 2.55
},
"pillow1": {
"who": "mite",
"text": "אז אתם ישנים אצלנו בבית.",
"dur": 1.7
},
"pillow2": {
"who": "main",
"text": "אני ישן על שירותים?!",
"dur": 1.07
},
"pillow3": {
"who": "mite",
"text": "רגע, לאן אתם לוקחים אותנו?!",
"dur": 1.19
},
"pillow4": {
"who": "main",
"text": "מה זה אצלנו?!",
"dur": 0.74
},
"lice1": {
"who": "louse",
"text": "תכבסו, תכבסו. אני על הראש.",
"dur": 2.52
},
"lice2": {
"who": "louse",
"text": "כל המשפחה? ארוחה משפחתית.",
"dur": 1.77
},
"lice3": {
"who": "girl",
"text": "הכלב לא קשור.",
"dur": 0.85
},
"shoe1": {
"who": "main",
"text": "יש עקרב בנעל שלכם.",
"dur": 1.76
},
"shoe2": {
"who": "skeptic",
"text": "אוקיי. אני מנער.",
"dur": 1.6
},
"shoe3": {
"who": "main",
"text": "ואתה כבר נועל אותה.",
"dur": 0.86
},
"tick1": {
"who": "main",
"text": "מצאתם קרציה? אל תשרפו אותה.",
"dur": 2.02
},
"tick2": {
"who": "tick",
"text": "יאללה, תביאו מצית. אני לא ממהרת.",
"dur": 2.6
},
"tick3": {
"who": "tick",
"text": "ובזמן הזה? אני אוכלת.",
"dur": 1.43
},
"tick4": {
"who": "tick",
"text": "היי! היה לי נוח.",
"dur": 1.13
},
"brow1": {
"who": "main",
"text": "רגע. אתם יודעים מה גר לכם בגבות?",
"dur": 2.36
},
"brow2": {
"who": "bossMite",
"text": "שלום. אנחנו גרים לך בגבות.",
"dur": 1.8
},
"brow3": {
"who": "bossMite",
"text": "כבר שנים. לא שמת לב?",
"dur": 1.52
},
"fly1": {
"who": "skeptic",
"text": "תירגע. זה סתם עש קטן.",
"dur": 2.31
},
"fly2": {
"who": "main",
"text": "זה זבוב ניקוז. והוא לא בא מבחוץ.",
"dur": 2.35
},
"fly3": {
"who": "main",
"text": "הם לא עוקצים. רק מגעילים.",
"dur": 2.02
},
"germ1": {
"who": "germ",
"text": "בוקר טוב!",
"dur": 0.72
},
"germ2": {
"who": "main",
"text": "אז סוגרים את המכסה!",
"dur": 1.16
},
"germ3": {
"who": "germ",
"text": "אנחנו אוהבים מכסים.",
"dur": 1.33
},
"germ4": {
"who": "skeptic",
"text": "צחצחתי איתה. עכשיו.",
"dur": 1.38
},
"ear1": {
"who": "main",
"text": "מה יקרה אם ג'וק ייכנס לכם לאוזן?",
"dur": 1.8
},
"ear2": {
"who": "main",
"text": "אצבע! מקלון! מוציאים אותו!",
"dur": 1.47
},
"ear3": {
"who": "roach",
"text": "רגע, אני לא שוחה!",
"dur": 1.24
},
"mouse1": {
"who": "skeptic",
"text": "תירגע, זה פירורים.",
"dur": 1.79
},
"mouse2": {
"who": "main",
"text": "פירורים לא עושים קקי.",
"dur": 0.86
},
"mouse3": {
"who": "mouse",
"text": "חמאת בוטנים?! רגע, אני מגיע.",
"dur": 1.71
},
"lo": {
"who": "main",
"text": "לא!",
"dur": 0.41
},
"date": {
"who": "main",
"text": "אכלתי קקי של תולעת?!",
"dur": 1.29
},
"larva1": {
"who": "worm",
"text": "מגעיל?! גרתי פה ראשון!",
"dur": 1.64
},
"larva2": {
"who": "worm",
"text": "היי! פרטיות, בבקשה!",
"dur": 1.43
},
"up60": {
"who": "robot",
"text": "חרדה עולה. שישים אחוז.",
"dur": 2.16
},
"up70": {
"who": "robot",
"text": "חרדה עולה. שבעים אחוז.",
"dur": 1.89
},
"up80": {
"who": "robot",
"text": "חרדה. שמונים אחוז.",
"dur": 1.46
},
"up90": {
"who": "robot",
"text": "חרדה. תשעים אחוז.",
"dur": 1.51
},
"down": {
"who": "robot",
"text": "חרדה יורדת.",
"dur": 0.95
},
"win": {
"who": "main",
"text": "ניצחנו!",
"dur": 0.91
},
"clear1": {
"who": "main",
"text": "כלום. אין פה כלום.",
"dur": 0.96
},
"clear2": {
"who": "main",
"text": "לא מסוכן. רק מגעיל.",
"dur": 1.4
},
"clear3": {
"who": "skeptic",
"text": "אין שם כלום.",
"dur": 0.59
},
"clear4": {
"who": "girl",
"text": "זה לא מסוכן. רק מגעיל.",
"dur": 1.75
},
"tip": {
"who": "main",
"text": "נכון. זה טיפ חינם.",
"dur": 1.11
},
"someone": {
"who": "main",
"text": "מקרר לא מגרד. יש פה מישהו.",
"dur": 1.71
},
"scratch": {
"who": "main",
"text": "ומשהו במטבח מגרד.",
"dur": 1.74
},
"listen": {
"who": "main",
"text": "תקשיב. שומע?",
"dur": 0.89
},
"right": {
"who": "main",
"text": "אני רק מוח, אבל אני צודק.",
"dur": 1.68
},
"window": {
"who": "main",
"text": "אני בורח מחלון השירותים.",
"dur": 1.72
},
"uright": {
"who": "skeptic",
"text": "אתה צודק.",
"dur": 0.54
},
"baby": {
"who": "main",
"text": "ומאז הלילה הזה, אני ישן כמו תינוק.",
"dur": 2.57
},
"girl": {
"who": "girl",
"text": "רגע, תן לי.",
"dur": 1.97
},
"skeptic": {
"who": "skeptic",
"text": "תירגע. אני שומר עליכם.",
"dur": 1.56
},
"protein": {
"who": "skeptic",
"text": "תירגע. זה סתם חלבון.",
"dur": 2.01
},
"od": {
"who": "main",
"text": "עוד חרדה לאוסף!",
"dur": 0.99
},
"rat1": {
"who": "main",
"text": "חולדה יכולה לצאת מהאסלה שלכם.",
"dur": 2.8
}
};
const SFX_FILES = ["squish", "crunch", "whoosh", "thud", "boom", "ding", "pop", "slap", "splash", "squeak", "sting"];
