# 02 - Database Design

## Database

```txt
PostgreSQL + Prisma
```

## Main Models

```txt
User
Topic
Vocabulary
VocabularyExample
UserVocabularyProgress
FavoriteWord
StudyPlan
StudyLog
Quiz
QuizQuestion
QuizAttempt
MatchingGame
MatchingGameItem
Achievement
UserAchievement
AiChatMessage
Notification
UserConnection
WorldChatMessage
DirectMessage
```

## Main Relations

```txt
User 1-n UserVocabularyProgress
User 1-n FavoriteWord
User 1-n StudyPlan
User 1-n StudyLog
User 1-n QuizAttempt
User 1-n UserAchievement
User 1-n AiChatMessage
User 1-n Notification
User 1-n UserConnection (as userA)
User 1-n UserConnection (as userB)
User 1-n UserConnection (as requestedBy)
User 1-n WorldChatMessage
User 1-n DirectMessage (sent)
User 1-n DirectMessage (received)

Topic 1-n Vocabulary
Topic 1-n Quiz
Topic 1-n MatchingGame

Vocabulary 1-n VocabularyExample
Vocabulary 1-n UserVocabularyProgress
Vocabulary 1-n FavoriteWord

Quiz 1-n QuizQuestion
Quiz 1-n QuizAttempt

MatchingGame 1-n MatchingGameItem
Achievement 1-n UserAchievement
MatchingGame n-0..1 Topic
Notification n-0..1 User
UserConnection n-1 User
WorldChatMessage n-1 User
DirectMessage n-1 User (sender)
DirectMessage n-1 User (recipient)
```

Notes:

- `MatchingGame.topicId` is nullable, so a game can belong to one topic or be a global game.
- `Notification.userId` is nullable, so a notification can target one user or be a system-wide notification.

## Required Enums

```txt
Role: STUDENT, ADMIN
WordStatus: NEW, LEARNING, REMEMBERED, DIFFICULT
QuestionType: CHOOSE_MEANING, CHOOSE_WORD, FILL_BLANK, LISTENING
UserConnectionStatus: PENDING, ACCEPTED, DECLINED
```

## Prisma Schema Draft

Codex must create `backend/wordup-api/prisma/schema.prisma` with the following model structure:

```prisma
model User {
  id             String   @id @default(uuid())
  fullName       String
  email          String   @unique
  passwordHash   String
  avatarUrl      String?
  role           Role     @default(STUDENT)
  level          String?  @default("A1")
  dailyGoal      Int      @default(10)
  currentStreak  Int      @default(0)
  totalXp        Int      @default(0)
  isActive       Boolean  @default(true)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  progresses     UserVocabularyProgress[]
  favorites      FavoriteWord[]
  studyPlans     StudyPlan[]
  studyLogs      StudyLog[]
  quizAttempts   QuizAttempt[]
  achievements   UserAchievement[]
  aiMessages     AiChatMessage[]
  notifications  Notification[]
  sentWorldMessages      WorldChatMessage[]
  sentDirectMessages     DirectMessage[]  @relation("DirectMessageSender")
  receivedDirectMessages DirectMessage[]  @relation("DirectMessageRecipient")
  connectionsAsUserA     UserConnection[] @relation("UserConnectionUserA")
  connectionsAsUserB     UserConnection[] @relation("UserConnectionUserB")
  connectionsRequested   UserConnection[] @relation("UserConnectionRequestedBy")
}

model Topic {
  id          String   @id @default(uuid())
  name        String
  description String?
  iconUrl     String?
  color       String?
  level       String?
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  vocabularies Vocabulary[]
  quizzes      Quiz[]
  matchingGames MatchingGame[]
}

model Vocabulary {
  id                String   @id @default(uuid())
  word              String
  phonetic          String?
  partOfSpeech      String?
  vietnameseMeaning String
  englishDefinition String?
  audioUrl          String?
  imageUrl          String?
  level             String?
  difficulty        Int      @default(1)
  topicId           String
  isActive          Boolean  @default(true)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  topic      Topic @relation(fields: [topicId], references: [id])
  examples   VocabularyExample[]
  progresses UserVocabularyProgress[]
  favorites  FavoriteWord[]
}

model VocabularyExample {
  id                String   @id @default(uuid())
  vocabularyId      String
  exampleEnglish    String
  exampleVietnamese String
  audioUrl          String?
  createdAt         DateTime @default(now())

  vocabulary Vocabulary @relation(fields: [vocabularyId], references: [id])
}

model UserVocabularyProgress {
  id             String     @id @default(uuid())
  userId         String
  vocabularyId   String
  status         WordStatus @default(NEW)
  reviewCount    Int        @default(0)
  correctCount   Int        @default(0)
  wrongCount     Int        @default(0)
  easeLevel      Int        @default(1)
  lastReviewedAt DateTime?
  nextReviewAt   DateTime?
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  user       User       @relation(fields: [userId], references: [id])
  vocabulary Vocabulary @relation(fields: [vocabularyId], references: [id])

  @@unique([userId, vocabularyId])
}

model FavoriteWord {
  id             String   @id @default(uuid())
  userId         String
  vocabularyId   String
  note           String?
  collectionName String?
  createdAt      DateTime @default(now())

  user       User       @relation(fields: [userId], references: [id])
  vocabulary Vocabulary @relation(fields: [vocabularyId], references: [id])

  @@unique([userId, vocabularyId])
}

model StudyPlan {
  id           String   @id @default(uuid())
  userId       String
  date         DateTime
  newWordGoal  Int      @default(10)
  reviewGoal   Int      @default(20)
  quizGoal     Int      @default(1)
  gameGoal     Int      @default(1)
  isCompleted  Boolean  @default(false)
  createdAt    DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
}

model StudyLog {
  id              String   @id @default(uuid())
  userId          String
  date            DateTime
  newWordsLearned Int      @default(0)
  wordsReviewed   Int      @default(0)
  quizzesDone     Int      @default(0)
  gamesPlayed     Int      @default(0)
  xpEarned        Int      @default(0)
  createdAt       DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
}

model Quiz {
  id          String   @id @default(uuid())
  title       String
  description String?
  topicId     String?
  level       String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  topic      Topic? @relation(fields: [topicId], references: [id])
  questions  QuizQuestion[]
  attempts   QuizAttempt[]
}

model QuizQuestion {
  id            String       @id @default(uuid())
  quizId        String
  questionText  String
  questionType  QuestionType
  optionA       String
  optionB       String
  optionC       String
  optionD       String
  correctAnswer String
  explanation   String?
  createdAt     DateTime     @default(now())

  quiz Quiz @relation(fields: [quizId], references: [id])
}

model QuizAttempt {
  id              String   @id @default(uuid())
  userId          String
  quizId          String
  score           Int
  total           Int
  durationSeconds Int?
  createdAt       DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
  quiz Quiz @relation(fields: [quizId], references: [id])
}

model MatchingGame {
  id        String   @id @default(uuid())
  title     String
  topicId   String?
  level     String?
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())

  topic Topic? @relation(fields: [topicId], references: [id])
  items MatchingGameItem[]
}

model MatchingGameItem {
  id      String @id @default(uuid())
  gameId  String
  word    String
  meaning String

  game MatchingGame @relation(fields: [gameId], references: [id])
}

model Achievement {
  id             String  @id @default(uuid())
  name           String
  description    String?
  iconUrl         String?
  conditionType   String
  conditionValue  Int
  isActive        Boolean @default(true)

  users UserAchievement[]
}

model UserAchievement {
  id            String   @id @default(uuid())
  userId        String
  achievementId String
  earnedAt      DateTime @default(now())

  user        User        @relation(fields: [userId], references: [id])
  achievement Achievement @relation(fields: [achievementId], references: [id])

  @@unique([userId, achievementId])
}

model AiChatMessage {
  id                  String   @id @default(uuid())
  userId              String
  userMessage         String
  aiResponse          String
  relatedVocabularyId String?
  createdAt           DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
}

model Notification {
  id        String   @id @default(uuid())
  userId    String?
  title     String
  message   String
  type      String
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  user User? @relation(fields: [userId], references: [id])
}

model UserConnection {
  id            String               @id @default(uuid())
  userAId       String
  userBId       String
  requestedById String
  status        UserConnectionStatus @default(PENDING)
  respondedAt   DateTime?
  createdAt     DateTime             @default(now())
  updatedAt     DateTime             @updatedAt

  userA       User @relation("UserConnectionUserA", fields: [userAId], references: [id])
  userB       User @relation("UserConnectionUserB", fields: [userBId], references: [id])
  requestedBy User @relation("UserConnectionRequestedBy", fields: [requestedById], references: [id])

  @@unique([userAId, userBId])
}

model WorldChatMessage {
  id        String   @id @default(uuid())
  userId    String
  message   String
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
}

model DirectMessage {
  id          String   @id @default(uuid())
  senderId    String
  recipientId String
  message     String
  createdAt   DateTime @default(now())

  sender    User @relation("DirectMessageSender", fields: [senderId], references: [id])
  recipient User @relation("DirectMessageRecipient", fields: [recipientId], references: [id])
}

// Enums

enum Role {
  STUDENT
  ADMIN
}

enum WordStatus {
  NEW
  LEARNING
  REMEMBERED
  DIFFICULT
}

enum QuestionType {
  CHOOSE_MEANING
  CHOOSE_WORD
  FILL_BLANK
  LISTENING
}

enum UserConnectionStatus {
  PENDING
  ACCEPTED
  DECLINED
}
```

## Seed Data Requirements

- 1 admin.
- 1 student demo.
- 8 topics.
- 30 vocabularies.
- At least 1 English-Vietnamese example per vocabulary.
- 2 quizzes.
- 1 matching game.

## Social MVP Notes

- `UserConnection` stores one normalized pair per two users and carries the latest friend-request state.
- `requestedById` identifies who sent the latest request for that pair.
- `status=ACCEPTED` is the source of truth for friendship and unlocks direct chat.
- `WorldChatMessage` is the public chat room feed.
- `DirectMessage` stores one-to-one friend chat messages.
