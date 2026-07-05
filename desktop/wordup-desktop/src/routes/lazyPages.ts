import { lazy, type ComponentType } from 'react';

type PageComponent = ComponentType;

function lazyNamedPage<TModule extends Record<string, PageComponent>>(
  loader: () => Promise<TModule>,
  exportName: keyof TModule,
) {
  return lazy(async () => {
    const module = await loader();

    return {
      default: module[exportName],
    };
  });
}

export const LoginPage = lazyNamedPage(
  () => import('../pages/public/LoginPage'),
  'LoginPage',
);
export const RegisterPage = lazyNamedPage(
  () => import('../pages/public/RegisterPage'),
  'RegisterPage',
);
export const ForgotPasswordPage = lazyNamedPage(
  () => import('../pages/public/ForgotPasswordPage'),
  'ForgotPasswordPage',
);

export const StudentDashboardPage = lazyNamedPage(
  () => import('../pages/student/StudentDashboardPage'),
  'StudentDashboardPage',
);
export const TopicsPage = lazyNamedPage(
  () => import('../pages/student/TopicsPage'),
  'TopicsPage',
);
export const TopicDetailPage = lazyNamedPage(
  () => import('../pages/student/TopicDetailPage'),
  'TopicDetailPage',
);
export const VocabularyDetailPage = lazyNamedPage(
  () => import('../pages/student/VocabularyDetailPage'),
  'VocabularyDetailPage',
);
export const FlashcardsPage = lazyNamedPage(
  () => import('../pages/student/FlashcardsPage'),
  'FlashcardsPage',
);
export const ReviewPage = lazyNamedPage(
  () => import('../pages/student/ReviewPage'),
  'ReviewPage',
);
export const QuizzesPage = lazyNamedPage(
  () => import('../pages/student/QuizzesPage'),
  'QuizzesPage',
);
export const QuizDetailPage = lazyNamedPage(
  () => import('../pages/student/QuizDetailPage'),
  'QuizDetailPage',
);
export const MatchingGamePage = lazyNamedPage(
  () => import('../pages/student/MatchingGamePage'),
  'MatchingGamePage',
);
export const FavoritesPage = lazyNamedPage(
  () => import('../pages/student/FavoritesPage'),
  'FavoritesPage',
);
export const ProgressPage = lazyNamedPage(
  () => import('../pages/student/ProgressPage'),
  'ProgressPage',
);
export const AchievementsPage = lazyNamedPage(
  () => import('../pages/student/AchievementsPage'),
  'AchievementsPage',
);
export const ProfilePage = lazyNamedPage(
  () => import('../pages/student/ProfilePage'),
  'ProfilePage',
);
export const AiAssistantPage = lazyNamedPage(
  () => import('../pages/student/AiAssistantPage'),
  'AiAssistantPage',
);
