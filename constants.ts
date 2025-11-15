import { Role, User, Course, AgeGroup, Language, Difficulty, PracticalWorkIntensity, Exam, CourseType } from './types';

const now = Date.now();
const oneMonth = 30 * 24 * 60 * 60 * 1000;

export const SYSTEM_TEACHER_ID = 'system-ai-teacher';

export const USERS: User[] = [
  { id: 'admin-1', name: 'Dr. Evelyn Reed', role: Role.Admin, email: 'e.reed@aiedu.com', createdAt: now - oneMonth * 3 },
  { id: 'teacher-1', name: 'Mr. David Chen', role: Role.Teacher, email: 'd.chen@aiedu.com', createdAt: now - oneMonth * 2.5 },
  { id: 'student-1', name: 'Sophia Miller', role: Role.Student, email: 's.miller@aiedu.com', createdAt: now - oneMonth * 2 },
  { id: 'student-2', name: 'Liam Garcia', role: Role.Student, email: 'l.garcia@aiedu.com', createdAt: now - oneMonth * 1 },
];

export const EXAM_PREP_COURSES: Course[] = [
    {
        id: 'exam-prep-lss',
        title: 'LSS Scholarship Success',
        subject: 'Scholarship Prep',
        grade: '4th Grade',
        ageGroup: AgeGroup.Primary,
        difficulty: Difficulty.Easy,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-lss',
        topics: [
            {
                id: 'lss-topic-eng',
                title: 'English Grammar Fun: Nouns and Verbs',
                textContent: "Hello, future scholars! In English, words have jobs. A **Noun** is a naming word. It can be a person (boy), a place (school), or a thing (book). A **Verb** is an action word. It tells you what is happening, like 'run', 'read', or 'sing'. Let's make a sentence: 'The **boy** **reads** a **book**.' Here, 'boy' and 'book' are nouns, and 'reads' is the verb! Understanding these jobs helps us make perfect sentences.",
                imagePrompt: "A cheerful cartoon classroom where friendly, animated letters 'N' (for Noun) and 'V' (for Verb) are teaching a group of happy children. The Noun is pointing to a picture of a cat, and the Verb is showing a picture of a running boy. Style: bright digital illustration.",
                imageBase64: 'https://picsum.photos/seed/lss-grammar/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Noun', definition: 'A word that names a person, place, animal, or thing (e.g., student, park, dog, pencil).' },
                        { word: 'Verb', definition: 'A word that shows an action or a state of being (e.g., jump, think, is, are).' }
                    ]
                }
            },
            {
                id: 'lss-topic-math',
                title: 'Everyday Mathematics: Solving Story Problems',
                textContent: `Math is everywhere, and story problems are like fun puzzles! Let's be math detectives and solve them.

The trick to solving story problems is to find the **clue words**! These words tell you what to do.

**Addition Clues (+):**
Look for words like **'in total'**, **'altogether'**, **'sum'**, **'combined'**, **'add'**, **'plus'**, or **'increase by'**. These words mean you need to put numbers together.
*Example 1:* Ravi has 15 pencils. His friend gives him 7 more. How many pencils does Ravi have **altogether**?
You add! 15 + 7 = 22 pencils.
*Example 2:* In a garden, there are 12 red flowers and 18 yellow flowers. How many flowers are there **in total**?
You add! 12 + 18 = 30 flowers.
*Example 3:* A class has 25 students. 5 new students join the class. What is the **total** number of students now?
You add! 25 + 5 = 30 students.

**Subtraction Clues (-):**
Look for phrases like **'how many are left'**, **'difference'**, **'take away'**, **'how many more'**, **'decrease by'**, or **'less than'**. These words mean you need to find what's remaining or compare numbers.
*Example 1:* There were 30 birds on a tree. 12 birds flew away. How many birds are **left** on the tree?
You subtract! 30 - 12 = 18 birds.
*Example 2:* Tom has 25 toy cars and Ali has 15. **How many more** cars does Tom have than Ali?
You subtract to find the difference! 25 - 15 = 10 cars.
*Example 3:* Sita had 50 rupees. She bought an ice cream for 20 rupees. How much money is **left** with her?
You subtract! 50 - 20 = 30 rupees.

**Multiplication Clues (×):**
Words like **'each'**, **'times'**, **'product of'**, **'total'**, or **'in all'** for equal groups are big clues. This is a fast way to do repeated addition.
*Example 1:* A box has 6 crayons. If you have 5 boxes, how many crayons do you have **in all**?
You multiply! 6 × 5 = 30 crayons.
*Example 2:* There are 7 rows of chairs in a hall. **Each** row has 10 chairs. What is the **total** number of chairs?
You multiply! 7 × 10 = 70 chairs.
*Example 3:* One bicycle has 2 wheels. How many wheels do 8 bicycles have in **total**?
You multiply! 2 × 8 = 16 wheels.

**Division Clues (÷):**
Look for phrases like **'share equally'**, **'split'**, **'distributed'**, **'average'**, or **'how many in each'**. This means you are breaking a big number into smaller, equal groups.
*Example 1:* You have 24 sweets to **share equally** among 4 friends. How many sweets does each friend get?
You divide! 24 ÷ 4 = 6 sweets for each friend.
*Example 2:* A baker made 48 cookies and wants to put them into boxes. If **each** box can hold 8 cookies, how many boxes will he need?
You divide! 48 ÷ 8 = 6 boxes.
*Example 3:* A teacher has 35 pencils to be **distributed** among 7 students. How many pencils will **each** student get?
You divide! 35 ÷ 7 = 5 pencils.

The LSS exam loves these story problems. Remember to read carefully, find the clue words, and you'll be a math superstar!`,
                imagePrompt: "A colorful illustration of a girl at a fruit stand with 4 baskets, each containing 5 bright red apples. A thought bubble above her head shows the equation '4 x 5 = 20'. Style: friendly, educational cartoon.",
                imageBase64: 'https://picsum.photos/seed/lss-story-math/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Clue Words', definition: 'Special words in a story problem that give hints about which math operation to use (add, subtract, multiply, or divide).' }
                    ],
                    keyConcepts: [
                        { concept: 'Story Problem', explanation: 'A math question written as a short story or real-life scenario. You have to read and understand the story to solve it.' },
                        { concept: 'Addition', explanation: 'Finding the total, or sum, by combining two or more numbers.' },
                        { concept: 'Subtraction', explanation: 'Taking one number away from another to find the difference or how much is left.' },
                        { concept: 'Multiplication', explanation: 'A shortcut for adding a number to itself a certain number of times. Used for equal groups.' },
                        { concept: 'Division', explanation: 'Splitting a number into equal parts or groups to find out how many are in each group.' }
                    ]
                }
            },
            {
                id: 'lss-topic-env',
                title: 'Our Amazing Environment: Living and Non-Living Things',
                textContent: "Our environment is everything around us! It has **Living Things** like plants, animals, and people. Living things can breathe, grow, and move. It also has **Non-Living Things** like rocks, water, and sunlight. These things do not grow or breathe, but they are very important for the living things. For example, plants (living) need water and sunlight (non-living) to make their food.",
                imagePrompt: "A beautiful digital painting of a park scene. On one side, there are living things: children playing, a dog running, and tall trees. On the other side, it highlights non-living things: a stone path, a flowing stream, and a bright sun in the sky. Arrows connect the non-living things to the living things they support.",
                imageBase64: 'https://picsum.photos/seed/lss-living/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Living Thing', definition: 'An organism that can grow, move, breathe, and reproduce. Examples: plants, animals, humans.' },
                        { word: 'Non-Living Thing', definition: 'An object that does not have life. It cannot grow, move on its own, or breathe. Examples: stone, water, chair.' }
                    ]
                }
            },
            {
                id: 'lss-topic-gk',
                title: 'General Knowledge Boost: Our Country, India',
                textContent: "Let's learn some important facts about our amazing country, India! The capital of India is New Delhi. Our national animal is the majestic Tiger, and our national bird is the beautiful Peacock. India has many states, and each state has its own capital city. Knowing these facts is a big part of General Knowledge and will help you score well in the LSS exam!",
                imagePrompt: "A vibrant map of India. Icons are placed on the map: a lotus flower (national flower), a tiger, a peacock, and a star on New Delhi. The style is a colorful and simple infographic for children.",
                imageBase64: 'https://picsum.photos/seed/lss-india-gk/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Capital City', explanation: 'The most important city of a country or state, where the government is located.' },
                        { concept: 'National Symbol', explanation: 'An object, animal, or bird that represents a country. For India, the Tiger is the national animal.' }
                    ]
                }
            },
            {
                id: 'lss-topic-mental',
                title: 'Mastering Mental Ability: Finding the Pattern',
                textContent: "Mental ability questions are fun puzzles! Let's look at a shape pattern. Imagine a sequence: Circle, Square, Triangle, Circle, Square, ... What comes next? A Triangle! You found the repeating pattern. We will also practice with number patterns. For example, 10, 20, 30, 40... The next number is 50 because we are counting by tens. Spotting the pattern is the key to winning!",
                imagePrompt: "A digital illustration showing a series of colorful shapes (circle, square, triangle) in a line, with a glowing question mark after the last one. A child is pointing at the pattern with an excited expression.",
                imageBase64: 'https://picsum.photos/seed/lss-pattern/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Pattern', definition: 'A repeated design or sequence of numbers or shapes that follows a specific rule.' },
                        { word: 'Sequence', definition: 'A particular order in which related things follow each other.' }
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-uss',
        title: 'USS Scholarship Guide',
        subject: 'Scholarship Prep',
        grade: '7th Grade',
        ageGroup: AgeGroup.MiddleSchool,
        difficulty: Difficulty.Medium,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-uss',
        topics: [
            {
                id: 'uss-topic-new-1',
                title: 'Maths Whiz: Percentages & Simple Interest',
                textContent: "Percentages are a special type of fraction where the denominator is always 100. For example, 50% means 50 out of 100. This is very useful in real life, like for discounts! Another important topic is **Simple Interest**, which is the interest calculated on the principal amount. The formula is **I = (P × R × T) / 100**, where P is the principal, R is the rate of interest per year, and T is the time in years. Mastering these will give you a big advantage!",
                imagePrompt: "A clean, colorful infographic showing a shopping tag with a '50%' discount sign and a piggy bank with coins. The formula I = (P*R*T)/100 is written clearly on a notepad next to them. Style: modern, educational illustration.",
                imageBase64: 'https://picsum.photos/seed/uss-new-math/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                     formulas: [
                        { formula: "I = (P × R × T) / 100", explanation: "The formula to calculate Simple Interest, where P=Principal, R=Rate, and T=Time." }
                    ],
                    vocabulary: [
                        { word: "Percentage", definition: "A fraction of 100, represented by the '%' symbol." },
                        { word: "Simple Interest", definition: "A quick method of calculating the interest charge on a loan or principal amount." }
                    ]
                }
            },
            {
                id: 'uss-topic-new-2',
                title: 'Science Explorer: Acids, Bases, and Salts',
                textContent: "Let's dive into chemistry! **Acids** are substances that taste sour, like lemon juice. **Bases** are substances that feel soapy, like baking soda solution. To test if something is an acid or a base, we use an **indicator** like litmus paper. Red litmus turns blue in a base, and blue litmus turns red in an acid. When an acid and a base react, they neutralize each other to form **salt** and water. This is called a neutralization reaction.",
                imagePrompt: "A digital illustration of a science lab table. On one side, there's a beaker with red litmus paper turning blue. On the other, a beaker with blue litmus paper turning red. In the middle, two beakers are pouring their contents into a third one, which has salt crystals forming. Style: bright, cartoon-style science diagram.",
                imageBase64: 'https://picsum.photos/seed/uss-new-science/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: "Neutralization Reaction", explanation: "A chemical reaction in which an acid and a base react quantitatively with each other to form salt and water." }
                    ],
                    vocabulary: [
                        { word: "Acid", definition: "A substance that has a sour taste and turns blue litmus paper red." },
                        { word: "Base", definition: "A substance that has a bitter taste, feels soapy, and turns red litmus paper blue." },
                        { word: "Indicator", definition: "A substance that changes color when it comes in contact with an acid or a base." }
                    ]
                }
            },
            {
                id: 'uss-topic-new-3',
                title: 'Brain Power: GK & Mental Ability',
                textContent: "This section tests how you think! For **Mental Ability**, you will see patterns. For example, in the series 2, 4, 8, 16, what's next? It's 32, because each number is doubled. For **General Knowledge**, you should know about India's government. The head of the Government of India is the Prime Minister. Important current events, especially in sports and science, are also key topics to follow.",
                imagePrompt: "A split-screen illustration. On the left, a sequence of growing geometric shapes with a question mark at the end, symbolizing mental ability. On the right, an image of the Indian Parliament building and a satellite orbiting the Earth, symbolizing general knowledge. Style: modern, dynamic infographic.",
                imageBase64: 'https://picsum.photos/seed/uss-new-gkma/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: "Mental Ability", explanation: "Tests your logical reasoning and problem-solving skills without relying on textbook knowledge." },
                        { concept: "General Knowledge", explanation: "Awareness of a wide range of subjects, including current affairs, history, and civics." }
                    ],
                    vocabulary: [
                        { word: "Series Completion", definition: "Finding the next logical number or figure in a sequence." }
                    ]
                }
            },
            {
                id: 'uss-topic-lang',
                title: 'First Language Skills (English)',
                textContent: "To score well in the language section, you need a strong foundation in grammar and vocabulary. This includes understanding parts of speech, tenses, and sentence structure. Reading comprehension is also key. You will be given a passage and asked questions based on it. The trick is to read the passage carefully and find the answers within the text itself.",
                imagePrompt: "An open book with paragraphs of text on one page, and on the other page, key grammar terms like 'Noun', 'Verb', 'Tense' are highlighted with magnifying glasses. Style: educational infographic.",
                imageBase64: 'https://picsum.photos/seed/uss-english/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: "Reading Comprehension", explanation: "The ability to read text, process it, and understand its meaning. It relies on your ability to make inferences and identify the main idea." },
                    ],
                    vocabulary: [
                        { word: "Tense", definition: "A category that expresses time reference. The main tenses are past, present, and future." },
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-nmms',
        title: 'NMMS Scholarship Prep',
        subject: 'Scholarship Prep',
        grade: '8th Grade',
        ageGroup: AgeGroup.MiddleSchool,
        difficulty: Difficulty.Medium,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-nmms',
        topics: [
            {
                id: 'nmms-topic-mat-final',
                title: 'Decoding the MAT: Puzzles & Patterns',
                textContent: 'The Mental Ability Test (MAT) is a fun section that tests your logical thinking, not your textbook knowledge! It’s like being a detective. You’ll find different types of puzzles. **Analogies** are word pairs, like "Puppy is to Dog as Kitten is to ?". The answer is Cat! **Series Completion** questions give you a pattern to follow, like "5, 10, 15, 20, ?". The next number is 25! You also have **Classification** questions where you find the odd one out, for example: "Carrot, Potato, Tomato, Ginger". The odd one is Tomato because it grows above the ground. Practice is the key to becoming a MAT champion!',
                imagePrompt: 'A vibrant illustration of a human head silhouette filled with glowing gears, maze patterns, and puzzle pieces. Around the head, icons for analogies (A:B :: C:?), number series, and odd-one-out puzzles are floating. Style: modern, energetic infographic.',
                imageBase64: 'https://picsum.photos/seed/nmms-mat-final/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Analogy', explanation: 'A comparison between two things to show how they are alike. In MAT, it tests your ability to find relationships between words or concepts.' },
                        { concept: 'Pattern Recognition', explanation: 'The skill of identifying a rule or order in a series of numbers, letters, or shapes.' },
                    ],
                    vocabulary: [
                        { word: 'Classification', definition: 'Grouping items based on common properties, or finding the item that does not belong to the group.' }
                    ]
                }
            },
            {
                id: 'nmms-topic-science-final',
                title: 'SAT Science Essentials',
                textContent: 'The Science section of SAT covers your 7th and 8th grade syllabus. Key areas to focus on are:\n\n**Physics:** Understand concepts of Light (reflection, refraction), and Electricity (simple circuits, conductors, insulators).\n**Chemistry:** Learn about Acids, Bases, and Salts (what they are and how to test them with indicators like litmus), and the properties of Metals and Non-metals.\n**Biology:** The structure of a **Cell** (both plant and animal) is very important. Also, learn about **Microorganisms** - the tiny living things that can be both friends and foes!',
                imagePrompt: 'A dynamic triptych for science. The left panel shows light refracting through a glass prism. The middle panel shows a red litmus paper turning blue in a beaker. The right panel shows a detailed diagram of an animal cell with its parts labeled. Style: clean, educational infographic.',
                imageBase64: 'https://picsum.photos/seed/nmms-science-final/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                    dynamicContent: {
                    keyConcepts: [
                        { concept: 'Reflection of Light', explanation: 'The bouncing back of light after striking a surface. A mirror shows reflection.' },
                        { concept: 'Acids and Bases', explanation: 'Acids are typically sour and turn blue litmus red. Bases are typically bitter, feel soapy, and turn red litmus blue.' }
                    ],
                    vocabulary: [
                        { word: 'Cell', definition: 'The smallest structural and functional unit of all living organisms.' },
                        { word: 'Microorganism', definition: 'A microscopic organism, such as a bacterium, virus, or fungus, that is too small to be seen with the naked eye.' }
                    ]
                }
            },
            {
                id: 'nmms-topic-social-final',
                title: 'Social Science for SAT Success',
                textContent: 'Social Science in the SAT covers History and Civics. For **History**, the Indian Freedom Struggle is a very important chapter. Remember key events like the **Revolt of 1857**, which was the first major uprising against the British, and the movements led by Mahatma Gandhi. For **Civics**, you must know about the **Constitution of India**. It is the rulebook for our country. It gives us our Fundamental Rights. Also, learn about the **Parliament**, which makes laws for the entire country.',
                imagePrompt: 'A split-screen illustration with a historical feel. On the left, a scene depicting Indian freedom fighters during the 1857 revolt. On the right, an image of the Indian Parliament building with the Preamble of the Constitution overlaid on it. Style: combination of historical illustration and modern infographic.',
                imageBase64: 'https://picsum.photos/seed/nmms-social-final/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Revolt of 1857', explanation: 'A major rebellion in India against the rule of the British East India Company, also known as India\'s First War of Independence.' },
                        { concept: 'Constitution of India', explanation: 'The supreme law of India, which lays down the framework defining fundamental political principles, establishes the structure, procedures, powers, and duties of government institutions.' },
                    ],
                    vocabulary: [
                        { word: 'Parliament', definition: 'The supreme legislative body of India, consisting of the President and two Houses: the Rajya Sabha (Council of States) and the Lok Sabha (House of the People).' }
                    ]
                }
            },
            {
                id: 'nmms-topic-math-final',
                title: 'SAT Mathematics: Key Formulas & Problems',
                textContent: `The Mathematics part of the SAT tests your problem-solving skills from classes 7 and 8. You should be strong in:

**Algebra:** Solving linear equations is a key skill. Let's try a word problem: "If 5 is added to three times a number, the result is 20. Find the number."
Let the number be 'x'. Three times the number is 3x. Adding 5 gives 3x + 5.
So, the equation is 3x + 5 = 20.
To solve it, first subtract 5 from both sides: 3x = 15.
Now, divide by 3: x = 5. The number is 5!

**Mensuration:** This is all about measurement. You must remember formulas for area and perimeter. For example, the area of a circle is calculated using the formula **A = πr²**.
Let's solve a problem: "A circular garden has a radius of 7 meters. A path 3.5 meters wide is built around it. Find the area of the path."
First, find the area of the garden (small circle): Area = (22/7) * 7 * 7 = 154 sq. m.
The radius of the garden with the path (big circle) is 7 + 3.5 = 10.5 meters.
Area of the big circle = (22/7) * 10.5 * 10.5 = 346.5 sq. m.
The area of the path is the difference: 346.5 - 154 = 192.5 sq. m.`,
                imagePrompt: 'A vibrant digital blackboard with chalk-style drawings. It shows a circle with its area formula (A = πr²) and a square with its area formula (A = s²). A sample problem is being solved step-by-step. Style: clean, colorful, and educational.',
                imageBase64: 'https://picsum.photos/seed/nmms-math-final/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                    formulas: [
                        { formula: "A = πr²", explanation: "Formula for the area of a circle, where 'A' is the area and 'r' is the radius." },
                        { formula: "Area of Square = side × side", explanation: "Formula for the area of a square, where 'side' is the length of one of its sides." }
                    ],
                    keyConcepts: [
                        { concept: 'Mensuration', explanation: 'A branch of mathematics that deals with the measurement of lengths, areas, and volumes of geometric figures.' },
                        { concept: 'Linear Equation', explanation: 'An algebraic equation in which each term has an exponent of one and the graphing of the equation results in a straight line.'}
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-ntse',
        title: 'NTSE Overview & Strategy',
        subject: 'Talent Search Prep',
        grade: '10th Grade',
        ageGroup: AgeGroup.HighSchool,
        difficulty: Difficulty.Hard,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-ntse',
        topics: [
            {
                id: 'ntse-topic-new-1',
                title: 'Understanding NTSE: MAT & SAT',
                textContent: 'The National Talent Search Examination (NTSE) is a prestigious scholarship exam to identify high-achieving students. It consists of two parts: the Mental Ability Test (MAT) and the Scholastic Aptitude Test (SAT), which covers Science, Social Sciences, and Mathematics from the 9th and 10th grade syllabus. Note: The exam has been temporarily suspended since 2021-22, so it is important to wait for official notifications from NCERT.',
                imagePrompt: 'An illustration of a staircase leading up to a glowing trophy labeled "NTSE Scholar". The steps are labeled "MAT" and "SAT". A small sign with a pause symbol (||) is placed near the bottom step to indicate its current status.',
                imageBase64: 'https://picsum.photos/seed/ntse-new-overview/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Scholastic', definition: 'Relating to schools, scholars, or education.' },
                        { word: 'Aptitude', definition: 'A natural ability to do something.' },
                    ]
                }
            },
            {
                id: 'ntse-topic-new-2',
                title: 'Advanced Mental Ability (MAT) Practice',
                textContent: 'The NTSE MAT section goes beyond simple puzzles. It tests higher-order thinking skills with complex questions on verbal and non-verbal reasoning, series, analogies, classification, and logical deductions. Consistent practice is key to mastering this section.',
                imagePrompt: 'A complex 3D logic puzzle, like a Rubik\'s cube transforming into a maze, with glowing lines showing the solution path. Style: abstract, futuristic.',
                imageBase64: 'https://picsum.photos/seed/ntse-new-mat/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Verbal Reasoning', explanation: 'The ability to understand and logically work through concepts and problems expressed in words.' },
                        { concept: 'Non-Verbal Reasoning', explanation: 'The ability to understand and analyze visual information and solve problems using shapes, patterns, and diagrams.' },
                    ]
                }
            },
            {
                id: 'ntse-topic-sat-sci',
                title: 'NTSE SAT Science Deep Dive',
                textContent: "The Science section of the NTSE SAT requires a deep understanding of concepts from 9th and 10th-grade curricula. In Physics, focus on Electricity and its Magnetic Effects. In Chemistry, Carbon and its Compounds is a high-yield chapter. In Biology, Life Processes (nutrition, respiration, transportation, excretion) and Heredity and Evolution are critical. Questions are often application-based, so a clear conceptual foundation is essential.",
                imagePrompt: "A detailed triptych scientific illustration. The left panel shows a diagram of an electric motor. The center panel shows different allotropes of carbon like diamond and graphite. The right panel shows a detailed diagram of the human respiratory system. Style: clean, scientific infographic.",
                imageBase64: 'https://picsum.photos/seed/ntse-sat-sci/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    formulas: [
                        { formula: "F = BIl sin(θ)", explanation: "The formula for the force (F) on a current-carrying conductor in a magnetic field, where B is the magnetic field strength, I is the current, and l is the length of the conductor." }
                    ],
                    vocabulary: [
                        { word: "Allotropes", definition: "Different structural forms of the same element in the same physical state. For example, diamond and graphite are allotropes of carbon." }
                    ]
                }
            },
            {
                id: 'ntse-topic-sat-ss',
                title: 'NTSE SAT Social Science Insights',
                textContent: "For Social Science, focus on key themes from the 10th-grade syllabus. In History, 'The Rise of Nationalism in Europe' and 'Nationalism in India' are very important. In Civics (Political Science), understand concepts of 'Power Sharing' and 'Federalism'. In Geography, chapters on 'Resources and Development' and 'Agriculture' are frequently tested. A timeline of historical events and understanding of constitutional articles can be very helpful.",
                imagePrompt: "An artistic collage showing a map of Europe with arrows depicting the spread of nationalism, the Preamble of the Indian Constitution, and a map of India highlighting major crop-producing regions. Style: historical and infographic blend.",
                imageBase64: 'https://picsum.photos/seed/ntse-sat-ss/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: "Nationalism", explanation: "An ideology and movement that promotes the interests of a particular nation, especially with the aim of gaining and maintaining the nation's sovereignty over its homeland." },
                        { concept: "Federalism", explanation: "A system of government in which power is divided between a central authority and various constituent units of the country." }
                    ],
                    vocabulary: [
                        { word: "Satyagraha", definition: "A policy of passive political resistance, especially that advocated by Mahatma Gandhi against British rule in India." }
                    ]
                }
            },
            {
                id: 'ntse-topic-sat-math',
                title: 'NTSE SAT Mathematics Strategy',
                textContent: `Mathematics in the NTSE SAT tests both your conceptual clarity and problem-solving speed. The questions are based on the 9th and 10th-grade syllabus. Key areas to master are:\n\n1.  **Algebra:** Focus on Polynomials, Quadratic Equations, and Arithmetic Progressions. Understanding the nature of roots using the discriminant (D = b² - 4ac) is crucial.\n2.  **Geometry:** Thoroughly revise theorems related to Triangles (especially similarity) and Circles (tangents, chords).\n3.  **Trigonometry:** Master trigonometric ratios, identities like sin²θ + cos²θ = 1, and their applications in heights and distances.\n4.  **Mensuration:** Be quick with formulas for the surface area and volume of solids like cylinders, cones, and spheres.\n\nPractice is essential. Try to solve problems from previous years' papers to understand the pattern and difficulty level.`,
                imagePrompt: "A dynamic and abstract illustration representing mathematical problem-solving. It features interconnected geometric shapes (triangles, circles), a flowing graph of a parabola, and key formulas like the quadratic equation glowing in the background. Style: sleek, futuristic infographic.",
                imageBase64: 'https://picsum.photos/seed/ntse-sat-math/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    formulas: [
                        { formula: "x = [-b ± sqrt(b²-4ac)]/2a", explanation: "The quadratic formula, used to find the roots (solutions) of a quadratic equation of the form ax² + bx + c = 0." },
                        { formula: "sin²θ + cos²θ = 1", explanation: "A fundamental Pythagorean trigonometric identity that relates the sine and cosine functions." }
                    ],
                    keyConcepts: [
                        { concept: "Discriminant (D = b² - 4ac)", explanation: "A part of the quadratic formula used to determine the number and type of roots of a quadratic equation. If D > 0, there are two distinct real roots. If D = 0, there is one real root. If D < 0, there are no real roots." },
                    ],
                    vocabulary: [
                         { word: "Polynomial", definition: "An expression consisting of variables and coefficients, that involves only the operations of addition, subtraction, multiplication, and non-negative integer exponentiation of variables." }
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-keam',
        title: 'KEAM Engineering Prep Guide',
        subject: 'Engineering Entrance Prep',
        grade: '12th Grade',
        ageGroup: AgeGroup.HighSchool,
        difficulty: Difficulty.Hard,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-keam',
        topics: [
            {
                id: 'keam-topic-new-1',
                title: 'KEAM Structure & Negative Marking',
                textContent: 'KEAM for Engineering is a Computer Based Test (CBT) with 150 questions to be answered in 180 minutes. The questions are from Maths (75), Physics (45), and Chemistry (30). Be very careful with your answers, as there is negative marking: you get 4 marks for a correct answer, but lose 1 mark for a wrong one. This means guessing can be costly!',
                imagePrompt: 'A clean infographic on a computer screen. It shows a pie chart with sections for Maths (50%), Physics (30%), and Chemistry (20%). Next to it are icons of "+4" in green and "-1" in red to explain the marking scheme.',
                imageBase64: 'https://picsum.photos/seed/keam-new-structure/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Negative Marking', explanation: 'A penalty system where marks are deducted for incorrect answers. This requires a careful strategy of attempting only the questions you are confident about.' },
                        { concept: 'Time Management', explanation: 'The ability to use one\'s time effectively or productively, especially during an exam. With 150 questions in 180 minutes, speed and accuracy are crucial.' },
                    ]
                }
            },
            {
                id: 'keam-topic-new-2',
                title: 'KEAM Physics: Core Concepts',
                textContent: 'KEAM Physics focuses on problem-solving skills across Mechanics, Electrodynamics, and Optics. A deep understanding of core concepts and formulas is necessary. For example, applying Newton\'s laws of motion or Snell\'s law to solve numericals is a common question type.',
                imagePrompt: 'A dynamic illustration showing projectile motion with vectors, combined with a diagram of light refracting through a prism. Style: modern textbook diagram.',
                imageBase64: 'https://picsum.photos/seed/keam-new-physics/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    formulas: [
                        { formula: 'F = ma', explanation: "Newton's Second Law of Motion, where Force (F) equals mass (m) times acceleration (a)." },
                        { formula: 'n₁sin(θ₁) = n₂sin(θ₂)', explanation: "Snell's Law, which describes the relationship between the angles of incidence and refraction for a wave passing through a boundary between two different isotropic media." }
                    ]
                }
            },
             {
                id: 'keam-topic-new-3',
                title: 'KEAM Chemistry: Important Topics',
                textContent: "KEAM Chemistry covers a broad syllabus. In Physical Chemistry, focus on Thermodynamics and Equilibrium. Organic Chemistry will test your knowledge of reaction mechanisms, especially from chapters like Aldehydes, Ketones, and Carboxylic Acids. Inorganic Chemistry questions often come from p-block and d-block elements.",
                imagePrompt: "An infographic with three sections: a beaker with a graph for Physical Chemistry, a benzene ring with reaction arrows for Organic, and a periodic table with p-block highlighted for Inorganic.",
                imageBase64: 'https://picsum.photos/seed/keam-new-chem/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Mole Concept', definition: 'A convenient method of expressing the amount of a substance. One mole contains Avogadro\'s number (6.022 x 10²³) of entities.' },
                        { word: 'Hybridization', definition: 'The concept of mixing atomic orbitals to form new hybrid orbitals suitable for the qualitative description of atomic bonding properties.' },
                    ]
                }
            },
            {
                id: 'keam-topic-new-4',
                title: 'KEAM Mathematics: Speed & Accuracy',
                textContent: 'With 75 questions, Mathematics is the most significant section in KEAM. Key topics include Calculus, Coordinate Geometry, and Algebra. The focus is on both speed and accuracy. Learning shortcut methods for differentiation, integration, and solving matrix problems can save valuable time.',
                imagePrompt: 'An illustration of a stopwatch merged with a calculus graph, showing a tangent line being drawn rapidly. The background features algebraic equations. Style: sleek and modern.',
                imageBase64: 'https://picsum.photos/seed/keam-new-maths/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.High,
                dynamicContent: {
                    formulas: [
                        { formula: '∫xⁿ dx = (xⁿ⁺¹)/(n+1) + C', explanation: "The power rule for integration, a fundamental formula in calculus used to find the integral of a variable raised to a power." }
                    ]
                }
            },
            {
                id: 'keam-topic-new-5',
                title: 'KEAM Chemistry Challenge: Nernst Equation',
                textContent: "Let's tackle a high-level problem often seen in KEAM from electrochemistry. Consider a galvanic cell at 298K: Zn(s) | Zn²⁺(0.1 M) || Cu²⁺(0.01 M) | Cu(s). Given the standard reduction potentials E°(Zn²⁺/Zn) = -0.76 V and E°(Cu²⁺/Cu) = +0.34 V. What is the cell potential (E_cell)?\n\nFirst, find the **Standard Cell Potential (E°_cell)**: E°_cell = E°_cathode - E°_anode. Here, Copper is the cathode (reduction) and Zinc is the anode (oxidation). So, E°_cell = 0.34 - (-0.76) = 1.10 V.\n\nNow, we use the **Nernst Equation** for non-standard conditions: E_cell = E°_cell - (0.0592/n) * log(Q). Here, 'n' is the number of electrons transferred (n=2) and 'Q' is the reaction quotient. The reaction is Zn + Cu²⁺ → Zn²⁺ + Cu. So, Q = [Zn²⁺]/[Cu²⁺] = 0.1 / 0.01 = 10.\n\nFinally, calculate E_cell: E_cell = 1.10 - (0.0592/2) * log(10) = 1.10 - (0.0296 * 1) = 1.0704 V. Mastering this equation is key for scoring high in chemistry.",
                imagePrompt: "A clear, educational diagram of a galvanic cell (Daniell cell). It shows a Zinc electrode in a ZnSO₄ solution (labeled 0.1 M) and a Copper electrode in a CuSO₄ solution (labeled 0.01 M). The two are connected by a salt bridge and a voltmeter that reads 1.07 V. Arrows indicate electron flow from the Zinc anode to the Copper cathode. Style: scientific textbook illustration.",
                imageBase64: 'https://picsum.photos/seed/keam-nernst/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    formulas: [
                        { formula: "E_cell = E°_cell - (0.0592/n) * log(Q)", explanation: "The Nernst Equation (at 298K) calculates the cell potential under non-standard conditions. E°_cell is standard potential, n is electrons transferred, and Q is the reaction quotient." }
                    ],
                    keyConcepts: [
                        { concept: "Standard Cell Potential (E°_cell)", explanation: "The potential difference between the cathode and anode when the concentrations of all species are 1 M, the temperature is 298K, and pressure is 1 atm." },
                        { concept: "Reaction Quotient (Q)", explanation: "The ratio of the concentration of products to reactants for a reaction at any point in time, not necessarily at equilibrium." }
                    ],
                     vocabulary: [
                        { word: 'Anode', definition: 'The electrode where oxidation occurs (loss of electrons). In a galvanic cell, it is the negative electrode.' },
                        { word: 'Cathode', definition: 'The electrode where reduction occurs (gain of electrons). In a galvanic cell, it is the positive electrode.' }
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-jee-main',
        title: 'JEE Main: B.E./B.Tech Prep',
        subject: 'Engineering Entrance Prep',
        grade: '12th Grade',
        ageGroup: AgeGroup.HighSchool,
        difficulty: Difficulty.Hard,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-jee-main',
        topics: [
            {
                id: 'jee-main-topic-new-1',
                title: 'JEE Main Structure: MCQ vs NAT',
                textContent: 'JEE Main has two types of questions: Multiple Choice Questions (MCQs) and Numerical Answer Type (NAT). Each subject has 20 MCQs (+4, -1) and 10 NAT questions, of which you must answer any 5. NAT questions typically have no negative marking, making them a great scoring opportunity.',
                imagePrompt: 'A sleek, modern infographic breaking down the JEE Main paper. It has three columns for Physics, Chemistry, and Maths. Each column shows two boxes: one labeled "MCQ (+4/-1)" and another labeled "NAT (Answer 5 of 10)".',
                imageBase64: 'https://picsum.photos/seed/jee-main-new-breakdown/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Numerical Answer Type (NAT)', explanation: 'Questions where the answer is a number that has to be typed in, rather than selected from options. These often test precise calculation skills and have no negative marking.' },
                        { concept: 'Negative Marking Strategy', explanation: 'A plan for tackling questions with negative marks. It involves avoiding guesses on questions you are unsure about to protect your score.' },
                    ]
                }
            },
            {
                id: 'jee-main-topic-new-2',
                title: 'JEE Main Physics: Key Areas',
                textContent: "JEE Main Physics requires a deep conceptual understanding. Focus on Mechanics (especially Rotational Motion), Electrodynamics (from electrostatics to AC circuits), Optics, and Modern Physics (Dual Nature of Matter, Atoms, Nuclei).",
                imagePrompt: "A dynamic physics illustration showing a satellite orbiting a planet (for gravitation), an RLC circuit diagram, and the Bohr model of an atom, all connected with glowing lines.",
                imageBase64: 'https://picsum.photos/seed/jee-main-new-phy/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.High,
                dynamicContent: {
                    formulas: [
                        { formula: 'E = mc²', explanation: "Einstein's mass-energy equivalence formula, fundamental in modern physics." },
                        { formula: 'I = MR²', explanation: "The basic formula for the moment of inertia of a point mass, where I is moment of inertia, M is mass, and R is the distance from the axis of rotation." }
                    ]
                }
            },
            {
                id: 'jee-main-topic-new-3',
                title: 'JEE Main Chemistry: A Balanced Approach',
                textContent: 'JEE Main Chemistry balances Physical, Organic, and Inorganic sections. Important topics include Chemical Bonding, p-Block elements, Thermodynamics in Physical Chemistry, key named reactions in Organic Chemistry like the Aldol condensation, and Coordination Compounds.',
                imagePrompt: 'A stylized diagram showing the molecular orbital structure of a simple molecule, with atomic orbitals combining to form bonding and anti-bonding orbitals. Style: clean, scientific illustration.',
                imageBase64: 'https://picsum.photos/seed/jee-main-new-chem/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.High,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Stoichiometry', definition: 'The calculation of reactants and products in chemical reactions.' },
                        { word: 'Coordination Compound', definition: 'A compound consisting of a central metal atom or ion bonded to a surrounding group of molecules or ions, known as ligands.' },
                    ]
                }
            },
            {
                id: 'jee-main-topic-new-4',
                title: 'JEE Main Maths: Problem-Solving Techniques',
                textContent: "Maths in JEE Main is about problem-solving. Master Calculus (Limits, Differentiation, Integration), Conic Sections (Parabola, Ellipse, Hyperbola), and Algebra (Matrices, Determinants, Complex Numbers, Binomial Theorem). Practice is the only way to improve speed and accuracy.",
                imagePrompt: "An abstract representation of a complex mathematical problem being solved, with graphs of conic sections, matrix arrays, and integral symbols flowing together.",
                imageBase64: 'https://picsum.photos/seed/jee-main-new-math/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.High,
                dynamicContent: {
                    formulas: [
                        { formula: 'x²/a² + y²/b² = 1', explanation: "The standard equation of an ellipse centered at the origin." },
                        { formula: '(a + b)ⁿ = Σ C(n,k) aⁿ⁻ᵏ bᵏ', explanation: 'The Binomial Theorem, which describes the algebraic expansion of powers of a binomial.' }
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-neet',
        title: 'NEET-UG Crash Course',
        subject: 'Medical Entrance Prep',
        grade: '12th Grade',
        ageGroup: AgeGroup.HighSchool,
        difficulty: Difficulty.Hard,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-neet',
        topics: [
            {
                id: 'neet-topic-new-1',
                title: 'NEET Physics Strategy',
                textContent: 'NEET physics often tests direct formula application. High-weightage topics include Mechanics, Electrodynamics, and Modern Physics. Master kinematics equations like v = u + at and the lens maker\'s formula. Practice is key to improving speed.',
                imagePrompt: 'A clean, modern diagram illustrating the lens maker\'s formula with a biconvex lens, showing rays of light, focal length, and radii of curvature clearly labeled. Style: textbook diagram.',
                imageBase64: 'https://picsum.photos/seed/neet-new-physics/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                    formulas: [
                        { formula: '1/f = (μ-1)(1/R₁ - 1/R₂)', explanation: 'The Lens Maker\'s Formula relates the focal length of a lens to the refractive index of its material and the radii of curvature of its two surfaces.' },
                        { formula: 'v = u + at', explanation: 'A fundamental kinematic equation relating final velocity (v), initial velocity (u), acceleration (a), and time (t).' }
                    ]
                }
            },
            {
                id: 'neet-topic-new-2',
                title: 'NEET Chemistry: Organic & Inorganic Strategy',
                textContent: 'NEET Chemistry is heavily based on the NCERT syllabus. For Organic Chemistry, master named reactions and reaction mechanisms. For Inorganic, periodic trends and chemical bonding are key. Do not neglect chapters like Environmental Chemistry and Polymers.',
                imagePrompt: 'A vibrant infographic showing the three branches of chemistry. Organic chemistry is represented by a benzene ring, Inorganic by the periodic table, and Physical by a beaker with a graph showing reaction kinetics.',
                imageBase64: 'https://picsum.photos/seed/neet-new-chem/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Electronegativity', definition: 'The measure of the tendency of an atom to attract a bonding pair of electrons.' },
                        { word: 'Isomerism', definition: 'The phenomenon in which more than one compound has the same chemical formula but different chemical structures.' },
                    ]
                }
            },
            {
                id: 'neet-topic-new-3',
                title: 'NEET Biology: Mastering Botany & Zoology',
                textContent: 'Biology is the highest scoring section in NEET. A thorough, line-by-line reading of NCERT textbooks is mandatory. Pay special attention to diagrams, like the structure of a nephron or the stages of meiosis. Memorize cycles in plant physiology and the characteristics of different phyla in animal classification.',
                imagePrompt: 'A detailed, clearly labeled color diagram of a human nephron, showing all major parts and associated blood vessels. Style: educational biology illustration.',
                imageBase64: 'https://picsum.photos/seed/neet-new-bio/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Nephron', explanation: 'The basic structural and functional unit of the kidney. Its chief function is to regulate the concentration of water and soluble substances like salts by filtering the blood, reabsorbing what is needed and excreting the rest as urine.' },
                        { concept: 'Meiosis', explanation: 'A type of cell division that results in four daughter cells each with half the number of chromosomes of the parent cell, as in the production of gametes.' },
                    ]
                }
            },
            {
                id: 'neet-topic-new-4',
                title: 'NEET Exam Strategy: OMR & Time Management',
                textContent: 'The NEET exam uses an OMR (Optical Mark Recognition) sheet and has a specific structure with Section A and Section B in each subject, offering some choice. It is vital to practice filling OMR bubbles correctly to avoid errors. Managing 3 hours and 20 minutes across 180 questions requires a solid strategy to maximize your score and handle negative marking effectively.',
                imagePrompt: 'An illustration of a stopwatch next to a partially filled OMR sheet. A hand is carefully bubbling in an answer. The sheet is divided into sections labeled "Physics", "Chemistry", and "Biology".',
                imageBase64: 'https://picsum.photos/seed/neet-new-omr/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Low,
                dynamicContent: {
                     keyConcepts: [
                        { concept: 'OMR Bubbling', explanation: 'The process of filling circles on an OMR sheet. It must be done carefully to ensure the scanner reads it correctly. Incorrect bubbling can lead to lost marks.' },
                        { concept: 'Time Allocation', explanation: 'Strategically dividing the total exam duration among different subjects based on your strengths and weaknesses.' },
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
    {
        id: 'exam-prep-upsc',
        title: 'UPSC CSE Foundation',
        subject: 'Civil Services',
        grade: 'Degree Level',
        ageGroup: AgeGroup.Undergraduate,
        difficulty: Difficulty.Hard,
        language: Language.EN,
        teacherId: SYSTEM_TEACHER_ID,
        courseType: CourseType.ExamPrep,
        examId: 'exam-upsc-cse',
        topics: [
            {
                id: 'upsc-topic-1',
                title: 'Understanding the Syllabus',
                textContent: 'The UPSC Civil Services Examination is divided into three stages: Prelims, Mains, and the Interview. The Preliminary stage has two objective papers: General Studies Paper I and CSAT. The Mains stage is descriptive and includes an essay, four GS papers, two optional subject papers, and language papers. A thorough understanding of the syllabus is the first step to success.',
                imagePrompt: 'An elegant infographic showing the three stages of the UPSC CSE exam (Prelims, Mains, Interview) with icons and brief descriptions for each stage. Style: professional, clean, minimalist.',
                imageBase64: 'https://picsum.photos/seed/upsc-syllabus/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'CSAT', definition: 'Civil Services Aptitude Test, a qualifying paper in the UPSC Preliminary exam that tests comprehension, reasoning, and analytical ability.' }
                    ],
                    keyConcepts: [
                        { concept: 'Optional Subject', explanation: 'A specialized subject chosen by the candidate for the Main examination, consisting of two papers. The choice of optional is crucial for the final score.' },
                    ]
                }
            },
            {
                id: 'upsc-topic-polity',
                title: 'Indian Polity & Governance',
                textContent: 'Indian Polity is a cornerstone of the GS Prelims and Mains papers. Key topics include the making of the Constitution, Fundamental Rights and Duties, Directive Principles of State Policy (DPSP), the structure and functioning of the Parliament, and the Judiciary. Understanding the philosophical underpinnings and landmark Supreme Court cases is crucial.',
                imagePrompt: 'A stylized illustration of the Indian Parliament building with the scales of justice in the foreground and the cover of the Constitution of India in the background. Style: formal, infographic.',
                imageBase64: 'https://picsum.photos/seed/upsc-polity/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    keyConcepts: [
                        { concept: 'Fundamental Rights', explanation: 'A set of rights guaranteed to all citizens by the Constitution of India, considered essential for the development of the personality of every individual.' },
                        { concept: 'Separation of Powers', explanation: 'The division of government responsibilities into distinct branches (legislative, executive, and judicial) to limit any one branch from exercising the core functions of another.' }
                    ]
                }
            },
            {
                id: 'upsc-topic-economy',
                title: 'Indian Economy Essentials',
                textContent: "The Indian Economy section tests your understanding of core economic concepts and current affairs. Focus on topics like national income (GDP, GNP), inflation, banking systems (RBI's role), fiscal policy (budget, taxation), and monetary policy. Link these static concepts with current government schemes and economic trends.",
                imagePrompt: 'A modern infographic showing upward-trending economic graphs, the Reserve Bank of India building, and icons representing agriculture, industry, and services sectors. Style: clean, data visualization.',
                imageBase64: 'https://picsum.photos/seed/upsc-economy/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.None,
                dynamicContent: {
                    vocabulary: [
                        { word: 'Fiscal Policy', definition: 'The use of government spending and taxation to influence the economy.' },
                        { word: 'Monetary Policy', definition: "Policy adopted by the central bank of a nation to manage the money supply and credit conditions to stimulate or restrain economic activity." }
                    ]
                }
            },
            {
                id: 'upsc-topic-csat',
                title: 'Cracking the CSAT (GS Paper II)',
                textContent: "The CSAT paper is qualifying in nature, but its importance cannot be understated. It tests your aptitude in comprehension, interpersonal skills, logical reasoning, decision-making, and basic numeracy. The key is to practice regularly, especially with previous years' question papers, to build speed and accuracy to comfortably clear the 33% qualifying mark.",
                imagePrompt: 'An illustration showing a student solving a logic puzzle on one side and reading a complex passage on the other, with a stopwatch in the middle. Style: symbolic, educational cartoon.',
                imageBase64: 'https://picsum.photos/seed/upsc-csat/800/600',
                audioBase64: null,
                practicalWorkIntensity: PracticalWorkIntensity.Medium,
                dynamicContent: {
                    keyConcepts: [
                        { concept: "Qualifying Paper", explanation: "An exam paper where you only need to score a minimum percentage to pass; the marks are not counted for the final merit list." },
                        { concept: "Basic Numeracy", explanation: "Mathematical skills up to the Class 10 level, including number systems, percentages, and data interpretation." }
                    ]
                }
            }
        ],
        createdAt: now - oneMonth * 0.5,
    },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Introduction to Photosynthesis',
    subject: 'Biology',
    grade: '7th Grade',
    ageGroup: AgeGroup.MiddleSchool,
    difficulty: Difficulty.Medium,
    language: Language.EN,
    teacherId: 'teacher-1',
    courseType: CourseType.Standard,
    topics: [
      { 
        id: 'topic-1-1', 
        title: 'What is Photosynthesis?', 
        textContent: 'Photosynthesis is the process used by plants, algae, and certain bacteria to harness energy from sunlight and turn it into chemical energy.', 
        imagePrompt: '', 
        imageBase64: `https://picsum.photos/seed/photosynthesis/800/600`, 
        audioBase64: null, 
        practicalWorkIntensity: PracticalWorkIntensity.Medium,
        dynamicContent: {
            vocabulary: [
                { word: 'Photosynthesis', definition: 'The process by which green plants and some other organisms use sunlight to synthesize foods with the help of chlorophyll pigment.' },
                { word: 'Algae', definition: 'A simple, non-flowering, and typically aquatic plant of a large group that includes the seaweeds and many single-celled forms.' }
            ]
        } 
      },
      { 
        id: 'topic-1-2', 
        title: 'The Chemical Equation', 
        textContent: 'The overall balanced chemical equation for photosynthesis is 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.', 
        imagePrompt: '', 
        imageBase64: `https://picsum.photos/seed/equation/800/600`, 
        audioBase64: null, 
        practicalWorkIntensity: PracticalWorkIntensity.None,
        dynamicContent: {
            formulas: [
                { formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', explanation: 'Six molecules of carbon dioxide and six molecules of water react in the presence of sunlight to produce one molecule of glucose and six molecules of oxygen.' }
            ]
        }
      },
    ],
    createdAt: now - oneMonth * 2,
  },
  ...EXAM_PREP_COURSES,
];

export const AGE_GROUP_OPTIONS = Object.values(AgeGroup);
export const DIFFICULTY_OPTIONS = Object.values(Difficulty);
export const PRACTICAL_WORK_INTENSITY_OPTIONS = Object.values(PracticalWorkIntensity);

export const SUPPORTED_LANGUAGES = [
    { code: Language.EN, name: 'English' },
    { code: Language.HI, name: 'हिन्दी' },
    { code: Language.BN, name: 'বাংলা' },
    { code: Language.TA, name: 'தமிழ்' },
    { code: Language.MR, name: 'मराठी' },
    { code: Language.TE, name: 'తెలుగు' },
    { code: Language.GU, name: 'ગુજરાતી' },
    { code: Language.KN, name: 'ಕನ್ನಡ' },
    { code: Language.ML, name: 'മലയാളം' },
    { code: Language.PA, name: 'ਪੰਜਾਬੀ' },
    { code: Language.UR, name: 'اردو' },
];

export const COMPETITIVE_EXAMS: Exam[] = [
    {
        id: 'exam-lss',
        name: 'Lower Secondary Scholarship',
        acronym: 'LSS',
        levels: [AgeGroup.Primary],
        objective: 'To identify academic excellence in class 4 students and provide scholarships.',
        eligibility: 'Class 4 students (requires a certain percentage of marks).',
        conductedBy: 'Kerala Pareeksha Bhavan',
        structure: ['Single paper (OMR/Written).', 'Subjects: Malayalam, English, Mathematics, Environmental Studies, and General Knowledge.'],
    },
    {
        id: 'exam-uss',
        name: 'Upper Secondary Scholarship',
        acronym: 'USS',
        levels: [AgeGroup.MiddleSchool],
        objective: 'To provide scholarships to meritorious class 7 students.',
        eligibility: 'Class 7 students (requires a certain percentage of marks).',
        conductedBy: 'Kerala Pareeksha Bhavan',
        structure: ['Paper 1: First Language (Malayalam/English), Mathematics.', 'Paper 2: Social Science, Basic Science, General Knowledge/Mental Ability.', 'Questions are based on subjects up to class 7.'],
    },
    {
        id: 'exam-nmms',
        name: 'National Means-cum-Merit Scholarship',
        acronym: 'NMMS',
        levels: [AgeGroup.MiddleSchool],
        objective: 'To provide scholarships to meritorious students from economically weaker sections to complete their higher secondary education.',
        eligibility: 'Class 8 students in government/aided schools, below a certain annual income limit.',
        conductedBy: 'SCERT (Central Government Scheme)',
        structure: ['MAT (Mental Ability Test): 90 questions testing mental ability.', 'SAT (Scholastic Aptitude Test): 90 questions from Science, Social Science, and Mathematics of classes 7 and 8.'],
    },
    {
        id: 'exam-ntse',
        name: 'National Talent Search Examination',
        acronym: 'NTSE',
        levels: [AgeGroup.HighSchool],
        objective: 'To identify talented class 10 students and award scholarships up to the Ph.D. level.',
        eligibility: 'Class 10 students.',
        conductedBy: 'NCERT',
        structure: ['Stage I (State Level) and Stage II (National Level).', 'Includes MAT (Mental Ability Test) and SAT (Scholastic Aptitude Test) covering Science, Social Sciences, and Mathematics.'],
        note: 'This exam has been temporarily suspended since 2021-22. Await new notifications from NCERT.',
    },
    {
        id: 'exam-keam',
        name: 'Kerala Engineering Architecture Medical',
        acronym: 'KEAM',
        levels: [AgeGroup.HighSchool],
        objective: 'Admission to Engineering and Pharmacy courses in Kerala.',
        eligibility: '12th Grade / +2 Science stream.',
        conductedBy: 'CEE (Commissioner for Entrance Examinations), Kerala',
        structure: ['Computer Based Test (CBT).', 'Total 150 questions, 180 minutes.', 'Subjects: Maths (75), Physics (45), Chemistry (30).', 'Marking: +4 for correct answer, -1 for wrong answer.'],
    },
    {
        id: 'exam-neet',
        name: 'National Eligibility cum Entrance Test',
        acronym: 'NEET-UG',
        levels: [AgeGroup.HighSchool],
        objective: 'National entrance examination for medical (MBBS), dental (BDS), and AYUSH courses in India.',
        eligibility: '12th Grade / +2 with Biology Science stream.',
        conductedBy: 'NTA (National Testing Agency)',
        structure: ['Pen & Paper (OMR) examination.', 'Total 200 questions (180 to be answered), 720 marks.', 'Time: 3 hours 20 minutes.', 'Subjects: Physics, Chemistry, Botany, Zoology.', 'Marking: +4 for correct answer, -1 for wrong answer.'],
    },
    {
        id: 'exam-jee-main',
        name: 'Joint Entrance Examination Main',
        acronym: 'JEE Main',
        levels: [AgeGroup.HighSchool],
        objective: 'Admission to NITs, IIITs, and other centrally funded technical institutes. Qualifying exam for JEE Advanced (for IITs).',
        eligibility: '12th Grade / +2 with Maths Science stream.',
        conductedBy: 'NTA (National Testing Agency)',
        structure: ['Computer Based Test (CBT).', '90 questions (75 to be answered).', 'Subjects: Physics, Chemistry, Maths (20 MCQs + 10 Numerical questions each).', 'Marking: +4, -1 for MCQs. No negative marking for numerical questions.'],
    },
    {
        id: 'exam-jee-advanced',
        name: 'Joint Entrance Examination Advanced',
        acronym: 'JEE Advanced',
        levels: [AgeGroup.HighSchool],
        objective: 'Admission to undergraduate courses in Engineering, Sciences, and Architecture in the Indian Institutes of Technology (IITs).',
        eligibility: 'Must be among the top candidates in JEE Main. Subject to age and attempt limits.',
        conductedBy: 'One of the seven zonal IITs on a rotational basis.',
        structure: ['Two papers (Paper 1 and Paper 2), both compulsory.', 'Computer Based Test (CBT).', 'Questions from Physics, Chemistry, and Mathematics.', 'Various question types including MCQs with single/multiple correct answers, numerical answer type, etc.'],
    },
    {
        id: 'exam-clat',
        name: 'Common Law Admission Test',
        acronym: 'CLAT',
        levels: [AgeGroup.HighSchool],
        objective: 'Admission to undergraduate (UG) and postgraduate (PG) law programs in participating National Law Universities (NLUs).',
        eligibility: '12th Grade / +2 or equivalent for UG programs. LLB degree for PG programs.',
        conductedBy: 'Consortium of NLUs',
        structure: ['Offline, pen-and-paper exam.', 'Five sections: English Language, Current Affairs including General Knowledge, Legal Reasoning, Logical Reasoning, and Quantitative Techniques.', 'Comprehension-based questions.'],
    },
    {
        id: 'exam-nda',
        name: 'National Defence Academy & Naval Academy Examination',
        acronym: 'NDA & NA',
        levels: [AgeGroup.HighSchool],
        objective: 'Admission to the Army, Navy, and Air Force wings of the National Defence Academy (NDA) and the Indian Naval Academy Course (INAC).',
        eligibility: '12th Grade pass or appearing. Subject to age, marital status, and physical standards.',
        conductedBy: 'Union Public Service Commission (UPSC)',
        structure: ['Two parts: Written Exam and SSB Interview.', 'Written exam has two papers: Mathematics and General Ability Test (GAT).'],
    },
    {
        id: 'exam-cat',
        name: 'Common Admission Test',
        acronym: 'CAT',
        levels: [AgeGroup.Undergraduate, AgeGroup.Postgraduate],
        objective: 'Admission to postgraduate management programs (MBA) in Indian Institutes of Management (IIMs) and other top business schools in India.',
        eligibility: "Bachelor's degree with a minimum required percentage.",
        conductedBy: 'Indian Institutes of Management (IIMs)',
        structure: ['Computer Based Test (CBT).', 'Duration: 2 hours.', 'Three sections: Verbal Ability and Reading Comprehension (VARC), Data Interpretation and Logical Reasoning (DILR), and Quantitative Ability (QA).'],
    },
    {
        id: 'exam-kmat-kerala',
        name: 'Kerala Management Aptitude Test',
        acronym: 'KMAT Kerala',
        levels: [AgeGroup.Undergraduate, AgeGroup.Postgraduate],
        objective: 'State-level entrance examination for MBA/PGDM programs in colleges across Kerala.',
        eligibility: "Bachelor's degree from a recognized university.",
        conductedBy: 'Commissioner for Entrance Examinations (CEE), Kerala',
        structure: ['Computer Based Test (CBT).', '180 questions, 720 marks.', 'Four sections.', 'Marking: +4 for correct answer, -1 for wrong answer.'],
    },
    {
        id: 'exam-gate',
        name: 'Graduate Aptitude Test in Engineering',
        acronym: 'GATE',
        levels: [AgeGroup.Undergraduate],
        objective: 'Admission to Master\'s (M.E., M.Tech) and doctoral (Ph.D.) programs in Engineering/Technology/Architecture and for recruitment by Public Sector Undertakings (PSUs).',
        eligibility: 'Currently in the 3rd or higher year of an undergraduate degree program or have completed any government-approved degree program in Engineering/Technology/Architecture/Science/Commerce/Arts.',
        conductedBy: 'IISc Bangalore and seven IITs on behalf of the National Coordination Board – GATE.',
        structure: ['Computer Based Test (CBT).', 'Duration: 3 hours.', 'Total 65 questions for 100 marks.', 'Sections: General Aptitude (15 marks) and Core Subject (85 marks).', 'Includes MCQs, MSQs, and NAT questions.'],
    },
    {
        id: 'exam-ibps-po',
        name: 'IBPS Probationary Officer Exam',
        acronym: 'IBPS PO',
        levels: [AgeGroup.Undergraduate, AgeGroup.Postgraduate],
        objective: 'Recruitment of Probationary Officers (PO) in various public sector banks in India.',
        eligibility: 'A degree (Graduation) in any discipline from a recognized University.',
        conductedBy: 'Institute of Banking Personnel Selection (IBPS)',
        structure: ['Three stages: Preliminary Exam (Prelims), Main Exam, and Interview.', 'Prelims and Mains are online objective tests covering Reasoning, Quantitative Aptitude, English Language, and General Awareness.'],
    },
    {
        id: 'exam-ssc-cgl',
        name: 'Staff Selection Commission - Combined Graduate Level Examination',
        acronym: 'SSC CGL',
        levels: [AgeGroup.Undergraduate, AgeGroup.Postgraduate],
        objective: "Recruitment to various Group 'B' and Group 'C' posts in different ministries/departments/organizations of the Government of India.",
        eligibility: "Bachelor's Degree from a recognized University or equivalent.",
        conductedBy: 'Staff Selection Commission (SSC)',
        structure: ['Four-tier examination: Tier-I (Computer Based), Tier-II (Computer Based), Tier-III (Pen and Paper - Descriptive), and Tier-IV (Computer Proficiency Test/Skill Test).'],
    },
    {
        id: 'exam-ugc-net',
        name: 'UGC National Eligibility Test',
        acronym: 'UGC NET',
        levels: [AgeGroup.Postgraduate],
        objective: "To determine eligibility for 'Assistant Professor' and 'Junior Research Fellowship and Assistant Professor' in Indian universities and colleges.",
        eligibility: "Master's degree or equivalent with a minimum of 55% marks.",
        conductedBy: 'NTA (National Testing Agency)',
        structure: ['Computer Based Test (CBT).', 'Paper 1: Teaching/Research Aptitude, reasoning ability, reading comprehension, divergent thinking, and general awareness (50 questions).', 'Paper 2: Subject-specific paper based on the candidate\'s postgraduate specialization (100 questions).'],
    },
    {
        id: 'exam-csir-net',
        name: 'CSIR National Eligibility Test',
        acronym: 'CSIR NET',
        levels: [AgeGroup.Postgraduate],
        objective: "To determine eligibility for 'Junior Research Fellowship' (JRF) and for 'Lectureship' (LS)/'Assistant Professor' in Indian universities and colleges for science subjects.",
        eligibility: "Master's degree in a science stream (e.g., M.Sc.) or equivalent with a minimum of 55% marks.",
        conductedBy: 'NTA (National Testing Agency)',
        structure: ['Computer Based Test (CBT).', 'Single paper with three parts (A, B, C).', 'Part A: General Aptitude, common to all subjects.', 'Part B & C: Subject-specific questions.', 'Covers subjects like Life Sciences, Physical Sciences, Chemical Sciences, Mathematical Sciences, and Earth Sciences.'],
    },
    {
        id: 'exam-upsc-cse',
        name: 'UPSC Civil Services Examination',
        acronym: 'UPSC CSE',
        levels: [AgeGroup.Undergraduate, AgeGroup.Postgraduate],
        objective: 'Recruitment to various Civil Services of the Government of India, including the Indian Administrative Service (IAS), Indian Foreign Service (IFS), and Indian Police Service (IPS).',
        eligibility: "Bachelor's degree from any recognized university.",
        conductedBy: 'Union Public Service Commission (UPSC)',
        structure: ['Three stages: Preliminary Examination (two objective-type papers), Main Examination (nine conventional, descriptive papers), and a Personality Test (Interview).'],
    },
];