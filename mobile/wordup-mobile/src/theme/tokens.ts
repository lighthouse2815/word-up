import { Platform } from 'react-native';

export const colors = {
  paper: '#FFF9EC',
  paperAlt: '#FFF3D0',
  yellow: '#FFE89A',
  pink: '#FFB6C8',
  blue: '#B8DDF8',
  green: '#BEE8C5',
  coral: '#F7B3A7',
  ink: '#17324D',
  inkSoft: '#4B6280',
  line: '#B78B5E',
  white: '#FFFFFF',
  danger: '#D86B7A',
  success: '#4D8B63',
  overlay: 'rgba(23, 50, 77, 0.08)',
};

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const radius = {
  pill: 18,
  card: 28,
  input: 20,
};

export const shadows = Platform.select({
  ios: {
    shadowColor: '#A7794D',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  android: {
    elevation: 5,
  },
  default: {},
});
