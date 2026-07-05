import { MaterialCommunityIcons } from '@expo/vector-icons';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { AppSplashScreen } from '../components/common/AppSplashScreen';
import { useGetMeQuery } from '../features/auth/authApi';
import { bootstrapAuth, logout } from '../features/auth/authSlice';
import { colors } from '../theme/tokens';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { AchievementsScreen } from '../screens/student/AchievementsScreen';
import { AiAssistantScreen } from '../screens/student/AiAssistantScreen';
import { DashboardScreen } from '../screens/student/DashboardScreen';
import { FavoritesScreen } from '../screens/student/FavoritesScreen';
import { FlashcardsScreen } from '../screens/student/FlashcardsScreen';
import { MatchingGameScreen } from '../screens/student/MatchingGameScreen';
import { ProfileScreen } from '../screens/student/ProfileScreen';
import { ProgressScreen } from '../screens/student/ProgressScreen';
import { QuizDetailScreen } from '../screens/student/QuizDetailScreen';
import { QuizzesScreen } from '../screens/student/QuizzesScreen';
import { ReviewScreen } from '../screens/student/ReviewScreen';
import { TopicDetailScreen } from '../screens/student/TopicDetailScreen';
import { TopicsScreen } from '../screens/student/TopicsScreen';
import { VocabularyDetailScreen } from '../screens/student/VocabularyDetailScreen';
import type {
  AuthStackParamList,
  StudentStackParamList,
  StudentTabParamList,
} from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const StudentStack = createNativeStackNavigator<StudentStackParamList>();
const StudentTabs = createBottomTabNavigator<StudentTabParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.paper,
    card: colors.paper,
    text: colors.ink,
    border: 'rgba(183, 139, 94, 0.18)',
    primary: colors.ink,
    notification: colors.pink,
  },
};

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen component={LoginScreen} name="Login" />
      <AuthStack.Screen component={RegisterScreen} name="Register" />
    </AuthStack.Navigator>
  );
}

function StudentTabsNavigator() {
  return (
    <StudentTabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.inkSoft,
        tabBarStyle: {
          backgroundColor: 'rgba(255, 249, 236, 0.96)',
          borderTopColor: 'rgba(183, 139, 94, 0.18)',
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<keyof StudentTabParamList, keyof typeof MaterialCommunityIcons.glyphMap> = {
            DashboardTab: 'notebook-outline',
            TopicsTab: 'book-open-page-variant-outline',
            ReviewTab: 'history',
            FavoritesTab: 'heart-outline',
            ProfileTab: 'account-circle-outline',
          };

          return <MaterialCommunityIcons color={color} name={iconMap[route.name]} size={size} />;
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      })}
    >
      <StudentTabs.Screen component={DashboardScreen} name="DashboardTab" options={{ title: 'Home' }} />
      <StudentTabs.Screen component={TopicsScreen} name="TopicsTab" options={{ title: 'Topics' }} />
      <StudentTabs.Screen component={ReviewScreen} name="ReviewTab" options={{ title: 'Review' }} />
      <StudentTabs.Screen component={FavoritesScreen} name="FavoritesTab" options={{ title: 'Favorites' }} />
      <StudentTabs.Screen component={ProfileScreen} name="ProfileTab" options={{ title: 'Profile' }} />
    </StudentTabs.Navigator>
  );
}

function StudentNavigator() {
  return (
    <StudentStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.paper,
        },
        headerShadowVisible: false,
        headerTintColor: colors.ink,
        headerTitleStyle: {
          fontWeight: '800',
        },
        contentStyle: {
          backgroundColor: colors.paper,
        },
      }}
    >
      <StudentStack.Screen
        component={StudentTabsNavigator}
        name="StudentTabs"
        options={{ headerShown: false }}
      />
      <StudentStack.Screen component={TopicDetailScreen} name="TopicDetail" options={{ title: 'Topic detail' }} />
      <StudentStack.Screen component={VocabularyDetailScreen} name="VocabularyDetail" options={{ title: 'Vocabulary detail' }} />
      <StudentStack.Screen component={FlashcardsScreen} name="Flashcards" options={{ title: 'Flashcards' }} />
      <StudentStack.Screen component={QuizzesScreen} name="Quizzes" options={{ title: 'Quizzes' }} />
      <StudentStack.Screen component={QuizDetailScreen} name="QuizDetail" options={{ title: 'Quiz detail' }} />
      <StudentStack.Screen component={MatchingGameScreen} name="MatchingGame" options={{ title: 'Matching game' }} />
      <StudentStack.Screen component={ProgressScreen} name="Progress" options={{ title: 'Progress' }} />
      <StudentStack.Screen component={AchievementsScreen} name="Achievements" options={{ title: 'Achievements' }} />
      <StudentStack.Screen component={AiAssistantScreen} name="AiAssistant" options={{ title: 'AI Assistant' }} />
    </StudentStack.Navigator>
  );
}

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { accessToken, isAuthenticated, status } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(bootstrapAuth());
    }
  }, [dispatch, status]);

  useGetMeQuery(undefined, {
    skip: !accessToken,
  });

  if (status === 'idle' || status === 'bootstrapping') {
    return <AppSplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <StudentNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

export { logout };
