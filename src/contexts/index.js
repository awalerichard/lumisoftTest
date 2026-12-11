'use client';

/**
 * Central export point for all context providers
 */

export { AIProvider, useAIContext } from './AIContext';
export { BookingProvider, useBookingContext } from './BookingContext';
export { AuthProvider, useAuth } from './AuthContext';
export { LocaleProvider, useLocale } from './LocaleContext';
export { ThemeProvider, useTheme } from './ThemeContext';
export { 
  DashboardProvider, 
  useDashboard,
  useDashboardMetrics,
  useDashboardPerformance,
  useDashboardReservations,
  useDashboardChannels,
  useDashboardConversations,
  useDashboardHealth,
  useDashboardInsights,
  useCommunicationMetrics,
  useMessages
} from './DashboardContext';
