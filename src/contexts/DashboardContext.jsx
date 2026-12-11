'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getAccessToken } from '../lib/supabaseClient';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [communicationMetrics, setCommunicationMetrics] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageStats, setMessageStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('week');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isRealTime, setIsRealTime] = useState(false);

  // Helper to build auth headers
  const buildAuthHeaders = useCallback(async () => {
    const token = await getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  }, []);

  const handleAuthFailure = useCallback(async (status) => {
    if (status !== 401) return false;
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    } catch (error) {
      console.error('Failed to clear admin session after auth error', error);
    }
    setError('Session expired. Please sign in again.');
    setLoading(false);
    return true;
  }, []);

  // Fetch communication metrics
  const fetchCommunicationMetrics = useCallback(async (currentTimeframe = timeframe) => {
    try {
      const headers = await buildAuthHeaders();
      const response = await fetch(`/api/dashboard/metrics?timeframe=${currentTimeframe}`, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      if (await handleAuthFailure(response.status)) return;
      
      if (response.ok) {
        const result = await response.json();
        setCommunicationMetrics(result.data);
      }
    } catch (err) {
      console.error('Communication metrics fetch error:', err);
      // Don't set error - this is a non-critical fetch
    }
  }, [timeframe, buildAuthHeaders]);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async (currentTimeframe = timeframe) => {
    try {
      setError(null);
      const headers = await buildAuthHeaders();

      // Fetch both dashboard and metrics data in parallel
      const [dashboardResponse] = await Promise.all([
        fetch(`/api/dashboard?timeframe=${currentTimeframe}`, {
          method: 'GET',
          headers,
          credentials: 'include',
        }),
        fetchCommunicationMetrics(currentTimeframe)
      ]);
      
      if (!dashboardResponse.ok) {
        if (await handleAuthFailure(dashboardResponse.status)) return;
        const errorText = await dashboardResponse.text();
        let errorMessage = 'Failed to fetch dashboard data';
        
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error || errorMessage;
        } catch {
          errorMessage = `Server error (${dashboardResponse.status})`;
        }
        
        throw new Error(errorMessage);
      }
      
      const result = await dashboardResponse.json();
      setDashboardData(result.data);
      setLastUpdate(new Date(result.timestamp));
      setLoading(false);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.message || 'Unable to connect to dashboard API');
      setLoading(false);
    }
  }, [timeframe, handleAuthFailure, buildAuthHeaders, fetchCommunicationMetrics]);

  // Fetch messages
  const fetchMessages = useCallback(async (filters = {}) => {
    try {
      const headers = await buildAuthHeaders();
      const params = new URLSearchParams({
        type: filters.type || 'all',
        limit: filters.limit || '50',
        offset: filters.offset || '0',
        view: filters.view || 'messages',
      });

      if (filters.contactId) {
        params.append('contactId', filters.contactId);
      }

      if (filters.search) {
        params.append('search', filters.search);
      }

      const response = await fetch(`/api/messages?${params}`, {
        headers,
        credentials: 'include',
      });
      if (await handleAuthFailure(response.status)) return;
      const result = await response.json();

      if (result.success) {
        setMessages(result.messages || []);
        setMessageStats(result.stats || null);
      }
    } catch (err) {
      console.error('Messages fetch error:', err);
      // Don't set error - this is a non-critical fetch
    }
  }, [handleAuthFailure, buildAuthHeaders]);

  // Update timeframe and refetch data
  const updateTimeframe = useCallback(async (newTimeframe) => {
    setTimeframe(newTimeframe);
    setLoading(true);
    await fetchDashboardData(newTimeframe);
  }, [fetchDashboardData]);

  // Manual refresh
  const refreshData = useCallback(async () => {
    setLoading(true);
    await fetchDashboardData();
  }, [fetchDashboardData]);

  // Toggle real-time updates
  const toggleRealTime = useCallback(() => {
    setIsRealTime(prev => !prev);
  }, []);

  // Real-time data polling
  useEffect(() => {
    if (!isRealTime) return;

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000); // Update every 30 seconds when real-time is enabled

    return () => clearInterval(interval);
  }, [isRealTime, fetchDashboardData]);

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Auto-refresh every 5 minutes when not in real-time mode
  useEffect(() => {
    if (isRealTime) return;

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 300000); // Update every 5 minutes

    return () => clearInterval(interval);
  }, [isRealTime, fetchDashboardData]);

  const value = {
    // Data
    data: dashboardData,
    communicationMetrics,
    messages,
    messageStats,
    loading,
    error,
    timeframe,
    lastUpdate,
    isRealTime,

    // Actions
    updateTimeframe,
    refreshData,
    toggleRealTime,
    fetchMessages,
    
    // Computed values
    isConnected: !error && dashboardData,
    metricsCount: dashboardData ? Object.keys(dashboardData).length : 0
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  
  return context;
}

// Custom hooks for specific dashboard features
export function useDashboardMetrics() {
  const { data, loading, error } = useDashboard();
  
  return {
    metrics: data ? {
      totalBookings: data.totalBookings,
      pendingBookings: data.pendingBookings,
      monthlyRevenue: data.revenue.month,
      averageSpend: data.averageSpend,
      returningGuests: data.returningGuests,
      occupancyRate: data.occupancyRate,
      customerSatisfaction: data.customerSatisfaction,
      responseTime: data.responseTime
    } : null,
    loading,
    error
  };
}

export function useDashboardPerformance() {
  const { data, timeframe, updateTimeframe, loading, error } = useDashboard();
  
  return {
    performanceData: data?.performanceData || [],
    timeframe,
    updateTimeframe,
    trendSummary: data?.performanceData ? {
      totalBookings: data.performanceData.reduce((sum, point) => sum + point.bookings, 0),
      totalRevenue: data.performanceData.reduce((sum, point) => sum + point.revenue, 0),
      avgWaitlist: data.performanceData.reduce((sum, point) => sum + point.waitlist, 0) / data.performanceData.length,
      delta: timeframe === 'day' ? 8 : timeframe === 'week' ? 15 : 22
    } : null,
    loading,
    error
  };
}

export function useDashboardReservations() {
  const { data, loading, error, refreshData } = useDashboard();
  
  return {
    reservations: data?.upcomingReservations || [],
    totalToday: data?.todayBookings || 0,
    confirmed: data?.totalBookings || 0,
    pending: data?.pendingBookings || 0,
    refreshReservations: refreshData,
    loading,
    error
  };
}

export function useDashboardChannels() {
  const { data, loading, error } = useDashboard();
  
  return {
    channels: data?.channelBreakdown || [],
    loading,
    error
  };
}

export function useDashboardConversations() {
  const { data, loading, error } = useDashboard();
  
  return {
    conversations: data?.recentConversations || [],
    loading,
    error
  };
}

export function useDashboardHealth() {
  const { data, loading, error } = useDashboard();
  
  return {
    services: data?.serviceHealth || [],
    overallStatus: data?.serviceLevel || 0,
    loading,
    error
  };
}

export function useDashboardInsights() {
  const { data, loading, error } = useDashboard();
  
  return {
    insights: data?.businessInsights || [],
    loading,
    error
  };
}

export function useCommunicationMetrics() {
  const { communicationMetrics, timeframe, updateTimeframe, loading, error } = useDashboard();
  
  return {
    metrics: communicationMetrics?.metrics || null,
    timeSeries: communicationMetrics?.timeSeries || [],
    channelComparison: communicationMetrics?.channelComparison || [],
    compliance: communicationMetrics?.compliance || null,
    timeframe,
    updateTimeframe,
    loading,
    error
  };
}

export function useMessages() {
  const { messages, messageStats, fetchMessages, loading, error } = useDashboard();
  
  return {
    messages,
    stats: messageStats,
    fetchMessages,
    loading,
    error
  };
}