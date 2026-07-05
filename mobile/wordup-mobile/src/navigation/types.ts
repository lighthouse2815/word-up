import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type StudentTabParamList = {
  DashboardTab: undefined;
  TopicsTab: undefined;
  ReviewTab: undefined;
  FavoritesTab: undefined;
  ProfileTab: undefined;
};

export type StudentStackParamList = {
  StudentTabs: NavigatorScreenParams<StudentTabParamList> | undefined;
  TopicDetail: { topicId: string };
  VocabularyDetail: { vocabularyId: string };
  Flashcards: undefined;
  Quizzes: undefined;
  QuizDetail: { quizId: string };
  MatchingGame: { gameId?: string } | undefined;
  Progress: undefined;
  Achievements: undefined;
  AiAssistant: undefined;
};
