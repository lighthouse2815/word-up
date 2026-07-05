import bcrypt from 'bcrypt';
import {
  PrismaClient,
  QuestionType,
  Role,
  UserConnectionStatus,
  WordStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

const topicSeeds = [
  {
    name: 'Daily Life',
    description: 'Useful vocabulary for home, routines, and everyday activities.',
    color: '#FFE89A',
    level: 'A1',
  },
  {
    name: 'Food & Drink',
    description: 'Words for meals, taste, and cooking.',
    color: '#FFB6C8',
    level: 'A1',
  },
  {
    name: 'Travel',
    description: 'Essential vocabulary for trips and transportation.',
    color: '#B8DDF8',
    level: 'A2',
  },
  {
    name: 'School',
    description: 'Vocabulary for studying, classes, and campus life.',
    color: '#BEE8C5',
    level: 'A2',
  },
  {
    name: 'Work',
    description: 'Common office and career-related words.',
    color: '#FFD6A5',
    level: 'A2',
  },
  {
    name: 'Nature',
    description: 'Words about the environment and natural scenery.',
    color: '#CDEAC0',
    level: 'A2',
  },
  {
    name: 'Technology',
    description: 'Starter vocabulary for the digital world.',
    color: '#C7CEEA',
    level: 'A2',
  },
  {
    name: 'Emotions',
    description: 'Words that describe feelings and moods.',
    color: '#F8C8DC',
    level: 'A2',
  },
] as const;

const vocabularySeeds = [
  {
    topicName: 'Daily Life',
    word: 'routine',
    phonetic: '/ruːˈtiːn/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'thoi quen',
    englishDefinition: 'something you do regularly at the same time',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'My morning routine starts with a short walk.',
    exampleVietnamese: 'Thoi quen buoi sang cua toi bat dau bang mot cuoc di bo ngan.',
  },
  {
    topicName: 'Daily Life',
    word: 'neighbor',
    phonetic: '/ˈneɪbər/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'hang xom',
    englishDefinition: 'a person who lives near you',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'Our neighbor always waters the plants in the afternoon.',
    exampleVietnamese: 'Hang xom cua chung toi luon tuoi cay vao buoi chieu.',
  },
  {
    topicName: 'Daily Life',
    word: 'laundry',
    phonetic: '/ˈlɔːndri/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'quan ao can giat',
    englishDefinition: 'clothes that need washing or the act of washing them',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'I do the laundry every Sunday evening.',
    exampleVietnamese: 'Toi giat do vao moi toi Chu nhat.',
  },
  {
    topicName: 'Daily Life',
    word: 'breakfast',
    phonetic: '/ˈbrekfəst/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'bua sang',
    englishDefinition: 'the first meal of the day',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'She usually eats fruit for breakfast.',
    exampleVietnamese: 'Co ay thuong an trai cay vao bua sang.',
  },
  {
    topicName: 'Food & Drink',
    word: 'recipe',
    phonetic: '/ˈresəpi/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'cong thuc nau an',
    englishDefinition: 'instructions for preparing a dish',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'This recipe is simple enough for beginners.',
    exampleVietnamese: 'Cong thuc nay du don gian cho nguoi moi bat dau.',
  },
  {
    topicName: 'Food & Drink',
    word: 'bitter',
    phonetic: '/ˈbɪtər/',
    partOfSpeech: 'adjective',
    vietnameseMeaning: 'dang',
    englishDefinition: 'having a sharp taste that is not sweet',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'The coffee tastes a little bitter without sugar.',
    exampleVietnamese: 'Ca phe co vi hoi dang neu khong co duong.',
  },
  {
    topicName: 'Food & Drink',
    word: 'delicious',
    phonetic: '/dɪˈlɪʃəs/',
    partOfSpeech: 'adjective',
    vietnameseMeaning: 'ngon',
    englishDefinition: 'having a very pleasant taste',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'The soup was warm and delicious.',
    exampleVietnamese: 'Mon sup rat am va ngon.',
  },
  {
    topicName: 'Food & Drink',
    word: 'ingredient',
    phonetic: '/ɪnˈɡriːdiənt/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'nguyen lieu',
    englishDefinition: 'one of the foods used to make a dish',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'Fresh herbs are the secret ingredient in this salad.',
    exampleVietnamese: 'Cac loai rau thom tuoi la nguyen lieu bi quyet cua mon salad nay.',
  },
  {
    topicName: 'Travel',
    word: 'luggage',
    phonetic: '/ˈlʌɡɪdʒ/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'hanh ly',
    englishDefinition: 'bags and cases you take when you travel',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'Please keep your luggage with you at all times.',
    exampleVietnamese: 'Vui long giu hanh ly cua ban ben minh moi luc.',
  },
  {
    topicName: 'Travel',
    word: 'passport',
    phonetic: '/ˈpæspɔːrt/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'ho chieu',
    englishDefinition: 'an official document that allows you to travel abroad',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'You need a passport to fly to another country.',
    exampleVietnamese: 'Ban can ho chieu de bay den mot quoc gia khac.',
  },
  {
    topicName: 'Travel',
    word: 'itinerary',
    phonetic: '/aɪˈtɪnəreri/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'lich trinh',
    englishDefinition: 'a plan that lists the places and times of a trip',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'Our itinerary includes two days in Da Nang.',
    exampleVietnamese: 'Lich trinh cua chung toi bao gom hai ngay o Da Nang.',
  },
  {
    topicName: 'Travel',
    word: 'souvenir',
    phonetic: '/ˌsuːvəˈnɪr/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'qua luu niem',
    englishDefinition: 'something you keep to remember a place or event',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'I bought a small souvenir for my sister.',
    exampleVietnamese: 'Toi da mua mot mon qua luu niem nho cho chi gai toi.',
  },
  {
    topicName: 'School',
    word: 'homework',
    phonetic: '/ˈhoʊmwɜːrk/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'bai tap ve nha',
    englishDefinition: 'school work that students do at home',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'He finishes his homework before dinner.',
    exampleVietnamese: 'Cau ay hoan thanh bai tap ve nha truoc bua toi.',
  },
  {
    topicName: 'School',
    word: 'library',
    phonetic: '/ˈlaɪbreri/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'thu vien',
    englishDefinition: 'a place where books and other materials are available',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'The library is quiet in the early morning.',
    exampleVietnamese: 'Thu vien yen tinh vao sang som.',
  },
  {
    topicName: 'School',
    word: 'semester',
    phonetic: '/səˈmestər/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'hoc ky',
    englishDefinition: 'one of the two main periods of a school year',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'This semester ends in December.',
    exampleVietnamese: 'Hoc ky nay ket thuc vao thang Muoi Hai.',
  },
  {
    topicName: 'School',
    word: 'scholarship',
    phonetic: '/ˈskɑːlərʃɪp/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'hoc bong',
    englishDefinition: 'money given to a student to support education',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'She won a scholarship to study abroad.',
    exampleVietnamese: 'Co ay da gianh duoc hoc bong de du hoc.',
  },
  {
    topicName: 'Work',
    word: 'deadline',
    phonetic: '/ˈdedlaɪn/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'thoi han',
    englishDefinition: 'the time by which something must be finished',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'The project deadline is next Friday.',
    exampleVietnamese: 'Thoi han cua du an la thu Sau tuan toi.',
  },
  {
    topicName: 'Work',
    word: 'colleague',
    phonetic: '/ˈkɑːliːɡ/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'dong nghiep',
    englishDefinition: 'a person you work with',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'My colleague helped me prepare the report.',
    exampleVietnamese: 'Dong nghiep cua toi da giup toi chuan bi bao cao.',
  },
  {
    topicName: 'Work',
    word: 'meeting',
    phonetic: '/ˈmiːtɪŋ/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'cuoc hop',
    englishDefinition: 'an event where people gather to discuss something',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'We have a team meeting every Monday.',
    exampleVietnamese: 'Chung toi co cuoc hop nhom vao moi thu Hai.',
  },
  {
    topicName: 'Work',
    word: 'salary',
    phonetic: '/ˈsæləri/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'luong',
    englishDefinition: 'money that you receive from your job regularly',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'Her salary increased after the promotion.',
    exampleVietnamese: 'Luong cua co ay tang sau khi duoc thang chuc.',
  },
  {
    topicName: 'Nature',
    word: 'forest',
    phonetic: '/ˈfɔːrɪst/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'rung',
    englishDefinition: 'a large area covered with trees',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'They walked through the forest at sunrise.',
    exampleVietnamese: 'Ho di bo qua khu rung luc binh minh.',
  },
  {
    topicName: 'Nature',
    word: 'climate',
    phonetic: '/ˈklaɪmət/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'khi hau',
    englishDefinition: 'the usual weather conditions in a place',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'The climate here is warm all year round.',
    exampleVietnamese: 'Khi hau o day am ap quanh nam.',
  },
  {
    topicName: 'Nature',
    word: 'river',
    phonetic: '/ˈrɪvər/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'song',
    englishDefinition: 'a natural flow of water across land',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'A small river runs behind the village.',
    exampleVietnamese: 'Mot con song nho chay phia sau ngoi lang.',
  },
  {
    topicName: 'Nature',
    word: 'blossom',
    phonetic: '/ˈblɑːsəm/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'hoa no',
    englishDefinition: 'a flower or a state of flowering',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'Cherry blossom makes the park look magical.',
    exampleVietnamese: 'Hoa anh dao no khien cong vien trong that ky dieu.',
  },
  {
    topicName: 'Technology',
    word: 'browser',
    phonetic: '/ˈbraʊzər/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'trinh duyet',
    englishDefinition: 'software used to open websites on the internet',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'Open the link in your browser to read the article.',
    exampleVietnamese: 'Mo lien ket trong trinh duyet cua ban de doc bai viet.',
  },
  {
    topicName: 'Technology',
    word: 'password',
    phonetic: '/ˈpæswɜːrd/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'mat khau',
    englishDefinition: 'a secret word used to enter a computer system',
    level: 'A1',
    difficulty: 1,
    exampleEnglish: 'Please change your password every few months.',
    exampleVietnamese: 'Hay thay doi mat khau cua ban sau moi vai thang.',
  },
  {
    topicName: 'Technology',
    word: 'upload',
    phonetic: '/ˈʌploʊd/',
    partOfSpeech: 'verb',
    vietnameseMeaning: 'tai len',
    englishDefinition: 'to move data from your device to the internet',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'Do not forget to upload your homework before midnight.',
    exampleVietnamese: 'Dung quen tai bai tap cua ban len truoc nua dem.',
  },
  {
    topicName: 'Emotions',
    word: 'anxious',
    phonetic: '/ˈæŋkʃəs/',
    partOfSpeech: 'adjective',
    vietnameseMeaning: 'lo lang',
    englishDefinition: 'worried and nervous about something',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'She felt anxious before her English presentation.',
    exampleVietnamese: 'Co ay cam thay lo lang truoc bai thuyet trinh tieng Anh.',
  },
  {
    topicName: 'Emotions',
    word: 'cheerful',
    phonetic: '/ˈtʃɪrfl/',
    partOfSpeech: 'adjective',
    vietnameseMeaning: 'vui ve',
    englishDefinition: 'noticeably happy and positive',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'His cheerful smile made everyone relax.',
    exampleVietnamese: 'Nu cuoi vui ve cua anh ay khien moi nguoi thu gian.',
  },
  {
    topicName: 'Emotions',
    word: 'regret',
    phonetic: '/rɪˈɡret/',
    partOfSpeech: 'noun',
    vietnameseMeaning: 'su hoi tiec',
    englishDefinition: 'a feeling of sadness about something you wish were different',
    level: 'A2',
    difficulty: 2,
    exampleEnglish: 'He felt regret after missing the interview.',
    exampleVietnamese: 'Anh ay cam thay hoi tiec sau khi lo buoi phong van.',
  },
] as const;

const achievementSeeds = [
  {
    name: 'First Word',
    description: 'Learn your first vocabulary word.',
    conditionType: 'LEARN_WORDS',
    conditionValue: 1,
  },
  {
    name: 'Quiz Starter',
    description: 'Finish your first quiz.',
    conditionType: 'QUIZZES_DONE',
    conditionValue: 1,
  },
  {
    name: 'Seven Day Streak',
    description: 'Study for seven days in a row.',
    conditionType: 'STREAK_DAYS',
    conditionValue: 7,
  },
  {
    name: 'Favorite Collector',
    description: 'Save five words to favorites.',
    conditionType: 'FAVORITES_COUNT',
    conditionValue: 5,
  },
] as const;

async function main(): Promise<void> {
  await resetDatabase();

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const studentPasswordHash = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.create({
    data: {
      fullName: 'Admin WordUp',
      email: 'admin@wordup.local',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      level: 'C1',
      dailyGoal: 0,
      currentStreak: 0,
      totalXp: 0,
    },
  });

  const student = await prisma.user.create({
    data: {
      fullName: 'Linh Demo',
      email: 'student@example.com',
      passwordHash: studentPasswordHash,
      role: Role.STUDENT,
      level: 'A1',
      dailyGoal: 8,
      currentStreak: 3,
      totalXp: 180,
    },
  });

  const studentHoa = await prisma.user.create({
    data: {
      fullName: 'Hoa Study',
      email: 'hoa@example.com',
      passwordHash: studentPasswordHash,
      role: Role.STUDENT,
      level: 'A2',
      dailyGoal: 10,
      currentStreak: 6,
      totalXp: 360,
    },
  });

  const studentMinh = await prisma.user.create({
    data: {
      fullName: 'Minh Review',
      email: 'minh@example.com',
      passwordHash: studentPasswordHash,
      role: Role.STUDENT,
      level: 'B1',
      dailyGoal: 12,
      currentStreak: 4,
      totalXp: 250,
    },
  });

  const topicIdByName = new Map<string, string>();
  for (const [index, topic] of topicSeeds.entries()) {
    const createdTopic = await prisma.topic.create({
      data: {
        name: topic.name,
        description: topic.description,
        color: topic.color,
        level: topic.level,
        sortOrder: index + 1,
      },
    });
    topicIdByName.set(topic.name, createdTopic.id);
  }

  const vocabularyIdByWord = new Map<string, string>();
  for (const vocabulary of vocabularySeeds) {
    const createdVocabulary = await prisma.vocabulary.create({
      data: {
        word: vocabulary.word,
        phonetic: vocabulary.phonetic,
        partOfSpeech: vocabulary.partOfSpeech,
        vietnameseMeaning: vocabulary.vietnameseMeaning,
        englishDefinition: vocabulary.englishDefinition,
        level: vocabulary.level,
        difficulty: vocabulary.difficulty,
        topicId: topicIdByName.get(vocabulary.topicName)!,
        examples: {
          create: {
            exampleEnglish: vocabulary.exampleEnglish,
            exampleVietnamese: vocabulary.exampleVietnamese,
          },
        },
      },
    });
    vocabularyIdByWord.set(vocabulary.word, createdVocabulary.id);
  }

  const everydayQuiz = await prisma.quiz.create({
    data: {
      title: 'Everyday Starter Quiz',
      description: 'A quick check for daily life, school, and work words.',
      topicId: topicIdByName.get('Daily Life'),
      level: 'A1',
      questions: {
        create: [
          {
            questionText: "What is the Vietnamese meaning of 'routine'?",
            questionType: QuestionType.CHOOSE_MEANING,
            optionA: 'thoi quen',
            optionB: 'hoc bong',
            optionC: 'ho chieu',
            optionD: 'khi hau',
            correctAnswer: 'A',
            explanation: "'Routine' means a habit or something you do regularly.",
          },
          {
            questionText: "Choose the word that means 'bai tap ve nha'.",
            questionType: QuestionType.CHOOSE_WORD,
            optionA: 'breakfast',
            optionB: 'homework',
            optionC: 'salary',
            optionD: 'blossom',
            correctAnswer: 'B',
            explanation: "'Homework' is school work done at home.",
          },
          {
            questionText: 'Fill in the blank: I always eat ____ at 7 a.m.',
            questionType: QuestionType.FILL_BLANK,
            optionA: 'library',
            optionB: 'breakfast',
            optionC: 'luggage',
            optionD: 'regret',
            correctAnswer: 'B',
            explanation: 'The meal in the morning is breakfast.',
          },
          {
            questionText: 'Which word would you most likely hear in an office conversation?',
            questionType: QuestionType.LISTENING,
            optionA: 'meeting',
            optionB: 'forest',
            optionC: 'souvenir',
            optionD: 'neighbor',
            correctAnswer: 'A',
            explanation: 'A meeting is a common office activity.',
          },
        ],
      },
    },
  });

  const travelQuiz = await prisma.quiz.create({
    data: {
      title: 'Travel and Nature Quiz',
      description: 'Practice words for trips, places, and weather.',
      topicId: topicIdByName.get('Travel'),
      level: 'A2',
      questions: {
        create: [
          {
            questionText: "What is the Vietnamese meaning of 'passport'?",
            questionType: QuestionType.CHOOSE_MEANING,
            optionA: 'mat khau',
            optionB: 'hoc ky',
            optionC: 'ho chieu',
            optionD: 'qua luu niem',
            correctAnswer: 'C',
            explanation: 'A passport is an official travel document.',
          },
          {
            questionText: "Choose the word that means 'qua luu niem'.",
            questionType: QuestionType.CHOOSE_WORD,
            optionA: 'souvenir',
            optionB: 'deadline',
            optionC: 'browser',
            optionD: 'ingredient',
            correctAnswer: 'A',
            explanation: 'A souvenir is something you keep to remember a trip.',
          },
          {
            questionText: 'Fill in the blank: The Amazon is a famous ____. ',
            questionType: QuestionType.FILL_BLANK,
            optionA: 'salary',
            optionB: 'river',
            optionC: 'recipe',
            optionD: 'password',
            correctAnswer: 'B',
            explanation: 'The Amazon is one of the largest rivers in the world.',
          },
          {
            questionText: 'Which word is related to weather over many years?',
            questionType: QuestionType.LISTENING,
            optionA: 'climate',
            optionB: 'laundry',
            optionC: 'colleague',
            optionD: 'cheerful',
            correctAnswer: 'A',
            explanation: 'Climate describes long-term weather conditions.',
          },
        ],
      },
    },
  });

  await prisma.matchingGame.create({
    data: {
      title: 'Starter Matching Challenge',
      level: 'A1',
      topicId: null,
      items: {
        create: [
          { word: 'recipe', meaning: 'cong thuc nau an' },
          { word: 'luggage', meaning: 'hanh ly' },
          { word: 'library', meaning: 'thu vien' },
          { word: 'salary', meaning: 'luong' },
          { word: 'forest', meaning: 'rung' },
          { word: 'anxious', meaning: 'lo lang' },
        ],
      },
    },
  });

  const achievementIdByName = new Map<string, string>();
  for (const achievement of achievementSeeds) {
    const createdAchievement = await prisma.achievement.create({
      data: achievement,
    });
    achievementIdByName.set(achievement.name, createdAchievement.id);
  }

  const today = startOfDay(new Date());

  await prisma.studyPlan.create({
    data: {
      userId: student.id,
      date: today,
      newWordGoal: 8,
      reviewGoal: 10,
      quizGoal: 1,
      gameGoal: 1,
      isCompleted: false,
    },
  });

  await prisma.studyLog.createMany({
    data: [
      {
        userId: student.id,
        date: addDays(today, -2),
        newWordsLearned: 6,
        wordsReviewed: 4,
        quizzesDone: 1,
        gamesPlayed: 0,
        xpEarned: 45,
      },
      {
        userId: student.id,
        date: addDays(today, -1),
        newWordsLearned: 5,
        wordsReviewed: 7,
        quizzesDone: 0,
        gamesPlayed: 1,
        xpEarned: 50,
      },
      {
        userId: student.id,
        date: today,
        newWordsLearned: 3,
        wordsReviewed: 5,
        quizzesDone: 1,
        gamesPlayed: 1,
        xpEarned: 40,
      },
    ],
  });

  await prisma.userVocabularyProgress.createMany({
    data: [
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('routine')!,
        status: WordStatus.LEARNING,
        reviewCount: 2,
        correctCount: 1,
        wrongCount: 1,
        easeLevel: 1,
        lastReviewedAt: addDays(today, -2),
        nextReviewAt: addDays(today, 1),
      },
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('passport')!,
        status: WordStatus.REMEMBERED,
        reviewCount: 3,
        correctCount: 3,
        wrongCount: 0,
        easeLevel: 3,
        lastReviewedAt: addDays(today, -1),
        nextReviewAt: addDays(today, 7),
      },
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('homework')!,
        status: WordStatus.DIFFICULT,
        reviewCount: 4,
        correctCount: 2,
        wrongCount: 2,
        easeLevel: 1,
        lastReviewedAt: addDays(today, -1),
        nextReviewAt: today,
      },
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('anxious')!,
        status: WordStatus.LEARNING,
        reviewCount: 1,
        correctCount: 0,
        wrongCount: 1,
        easeLevel: 1,
        lastReviewedAt: addDays(today, -1),
        nextReviewAt: addDays(today, 1),
      },
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('delicious')!,
        status: WordStatus.REMEMBERED,
        reviewCount: 2,
        correctCount: 2,
        wrongCount: 0,
        easeLevel: 2,
        lastReviewedAt: addDays(today, -3),
        nextReviewAt: addDays(today, 3),
      },
    ],
  });

  await prisma.favoriteWord.createMany({
    data: [
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('passport')!,
        note: 'Useful for travel plans.',
        collectionName: 'Travel Essentials',
      },
      {
        userId: student.id,
        vocabularyId: vocabularyIdByWord.get('delicious')!,
        note: 'Easy to use in restaurant conversations.',
        collectionName: 'Daily Favorites',
      },
    ],
  });

  await prisma.quizAttempt.createMany({
    data: [
      {
        userId: student.id,
        quizId: everydayQuiz.id,
        score: 3,
        total: 4,
        durationSeconds: 140,
      },
      {
        userId: student.id,
        quizId: travelQuiz.id,
        score: 4,
        total: 4,
        durationSeconds: 115,
      },
    ],
  });

  await prisma.userAchievement.createMany({
    data: [
      {
        userId: student.id,
        achievementId: achievementIdByName.get('First Word')!,
        earnedAt: addDays(today, -2),
      },
      {
        userId: student.id,
        achievementId: achievementIdByName.get('Quiz Starter')!,
        earnedAt: addDays(today, -1),
      },
    ],
  });

  await prisma.aiChatMessage.create({
    data: {
      userId: student.id,
      relatedVocabularyId: vocabularyIdByWord.get('routine')!,
      userMessage: "Can you explain how to use the word 'routine' in daily conversations?",
      aiResponse:
        "You can use 'routine' to describe habits, for example: 'My evening routine includes reading for twenty minutes.'",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: null,
        title: 'Welcome to WordUp',
        message: "Start with today's vocabulary set and keep your streak alive.",
        type: 'SYSTEM',
        isRead: false,
      },
      {
        userId: student.id,
        title: 'Review Reminder',
        message: 'You have difficult words due for review today.',
        type: 'REMINDER',
        isRead: false,
      },
    ],
  });

  const acceptedConnection = await prisma.userConnection.create({
    data: {
      userAId: student.id < studentHoa.id ? student.id : studentHoa.id,
      userBId: student.id < studentHoa.id ? studentHoa.id : student.id,
      requestedById: student.id,
      status: UserConnectionStatus.ACCEPTED,
      respondedAt: addDays(startOfDay(new Date()), -2),
    },
  });

  await prisma.userConnection.create({
    data: {
      userAId: student.id < studentMinh.id ? student.id : studentMinh.id,
      userBId: student.id < studentMinh.id ? studentMinh.id : student.id,
      requestedById: studentMinh.id,
      status: UserConnectionStatus.PENDING,
      respondedAt: null,
    },
  });

  await prisma.worldChatMessage.createMany({
    data: [
      {
        userId: student.id,
        message: 'Chao moi nguoi, hom nay ai dang hoc topic Daily Life vay?',
      },
      {
        userId: studentHoa.id,
        message: 'Minh vua xong quiz Travel va duoc them kha nhieu XP.',
      },
      {
        userId: studentMinh.id,
        message: 'Ai co meo de nho nhung tu kho khong?',
      },
    ],
  });

  await prisma.directMessage.createMany({
    data: [
      {
        senderId: student.id,
        recipientId: studentHoa.id,
        message: 'Hello Hoa, toi thay ban dang top XP do.',
      },
      {
        senderId: studentHoa.id,
        recipientId: student.id,
        message: 'Cam on nhe, minh dang co gang giu streak moi ngay.',
      },
    ],
  });

  console.log(
    [
      'Seed completed.',
      `Users: ${admin.email}, ${student.email}, ${studentHoa.email}, ${studentMinh.email}`,
      `Topics: ${topicSeeds.length}`,
      `Vocabularies: ${vocabularySeeds.length}`,
      'Quizzes: 2',
      'Matching games: 1',
      `Achievements: ${achievementSeeds.length}`,
      `Accepted connections: ${acceptedConnection.id}`,
    ].join(' '),
  );
}

async function resetDatabase(): Promise<void> {
  await prisma.directMessage.deleteMany();
  await prisma.worldChatMessage.deleteMany();
  await prisma.userConnection.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.aiChatMessage.deleteMany();
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.quizQuestion.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.matchingGameItem.deleteMany();
  await prisma.matchingGame.deleteMany();
  await prisma.favoriteWord.deleteMany();
  await prisma.userVocabularyProgress.deleteMany();
  await prisma.studyPlan.deleteMany();
  await prisma.studyLog.deleteMany();
  await prisma.vocabularyExample.deleteMany();
  await prisma.vocabulary.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.user.deleteMany();
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

main()
  .catch((error: unknown) => {
    console.error('Seeding failed.', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
