import React, { useState, useEffect, useCallback, useRef } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import styles from "./MessageViewer.module.css";
import { getAccessToken } from "../../lib/supabaseClient";
/**
 * MessageViewer Component
 * Displays live SMS and WhatsApp messages with conversation threading
 * Features: Search, filters, real-time updates, privacy controls
 */
export default function MessageViewer({
  autoRefresh = false,
  refreshInterval = 30000,
  onMessageClick,
}) {
  const { t, locale } = useLocale();

  // State management
  const [view, setView] = useState("conversations"); // 'conversations' or 'messages'
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [filterType, setFilterType] = useState("all"); // all, sms, whatsapp
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Refs
  const refreshTimerRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        type: filterType,
        limit: "50",
        offset: offset.toString(),
        view: view,
      });

      if (selectedContact) {
        params.append("contactId", selectedContact.contactId);
      }

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      const token = await getAccessToken();
      const response = await fetch(`/api/messages?${params}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      const data = await response.json();

      if (data.success) {
        if (view === "conversations") {
          setConversations(data.conversations || []);
        } else {
          setMessages(data.messages || []);
          setHasMore(data.pagination?.hasMore || false);
        }
        setStats(data.stats || {});
        setError(null);
      } else {
        setError(data.error || t("messageViewer.errorFetch"));
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError(t("messageViewer.errorLoad"));
    } finally {
      setLoading(false);
    }
  }, [filterType, offset, view, selectedContact, searchQuery, t]);

  // Initial fetch and auto-refresh
  useEffect(() => {
    fetchMessages();

    if (autoRefresh && refreshInterval > 0) {
      refreshTimerRef.current = setInterval(fetchMessages, refreshInterval);
    }

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, [fetchMessages, autoRefresh, refreshInterval]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (view === "messages" && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, view]);

  // Handle conversation selection
  const handleConversationClick = (conversation) => {
    setSelectedContact(conversation);
    setView("messages");
    setOffset(0);
  };

  // Handle back to conversations
  const handleBackToConversations = () => {
    setSelectedContact(null);
    setView("conversations");
    setOffset(0);
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    // Less than 1 minute
    if (diff < 60000) return t("messageViewer.time.justNow");

    // Less than 1 hour
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return t("messageViewer.time.minutesAgo", { count: minutes });
    }

    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return t("messageViewer.time.hoursAgo", { count: hours });
    }

    // Less than 7 days
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return t("messageViewer.time.daysAgo", { count: days });
    }

    // Show date
    return date.toLocaleDateString(locale);
  };

  // Render conversation list
  const renderConversations = () => (
    <div className={styles.conversationList}>
      {conversations.map((conv) => (
        <div
          key={conv.contactId}
          className={styles.conversationCard}
          onClick={() => handleConversationClick(conv)}
        >
          <div className={styles.conversationHeader}>
            <div className={styles.contactInfo}>
              <div className={styles.contactAvatar}>
                {conv.contactName.charAt(0)}
              </div>
              <div className={styles.contactDetails}>
                <div className={styles.contactName}>{conv.contactName}</div>
                <div className={styles.contactPhone}>{conv.contactPhone}</div>
              </div>
            </div>
            <div className={styles.conversationMeta}>
              <div className={styles.timestamp}>
                {formatTime(conv.lastMessageTime)}
              </div>
              <div className={styles.channels}>
                {conv.channels.map((channel) => (
                  <span key={channel} className={styles.channelBadge}>
                    {channel === "SMS" ? "📱" : "💬"}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className={styles.lastMessage}>
            {conv.lastMessage.length > 80
              ? conv.lastMessage.substring(0, 80) + "..."
              : conv.lastMessage}
          </div>
          <div className={styles.conversationFooter}>
            <span className={styles.messageCount}>
              {t("messageViewer.messageCount", { count: conv.messageCount })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  // Render message thread
  const renderMessages = () => (
    <div className={styles.messageThread}>
      <div className={styles.threadHeader}>
        <button
          className={styles.backButton}
          onClick={handleBackToConversations}
        >
          ← {t("messageViewer.back")}
        </button>
        {selectedContact && (
          <div className={styles.threadTitle}>
            <div className={styles.threadContactName}>
              {selectedContact.contactName}
            </div>
            <div className={styles.threadContactPhone}>
              {selectedContact.contactPhone}
            </div>
          </div>
        )}
      </div>

      <div className={styles.messageList}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.messageItem} ${
              msg.direction === "inbound" ? styles.inbound : styles.outbound
            }`}
          >
            <div className={styles.messageBubble}>
              <div className={styles.messageHeader}>
                <span className={styles.messageFrom}>
                  {msg.direction === "inbound"
                    ? msg.contactName
                    : t("messageViewer.senderSelf")}
                </span>
                <span className={styles.messageChannel}>
                  {msg.channel === "SMS"
                    ? `📱 ${t("messageViewer.filters.sms")}`
                    : `💬 ${t("messageViewer.filters.whatsapp")}`}
                </span>
                {msg.isBot && (
                  <span className={styles.botBadge}>
                    🤖 {t("messageViewer.botLabel")}
                  </span>
                )}
              </div>
              <div className={styles.messageBody}>{msg.body}</div>
              <div className={styles.messageFooter}>
                <span className={styles.messageTime}>
                  {formatTime(msg.timestamp)}
                </span>
                <span className={styles.messageStatus}>
                  {msg.status === "delivered" && "✓"}
                  {msg.status === "read" && "✓✓"}
                </span>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );

  // Loading state
  if (loading && messages.length === 0 && conversations.length === 0) {
    return (
      <div className={styles.messageViewer}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>{t("messageViewer.loading")}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={styles.messageViewer}>
        <div className={styles.error}>
          <p>⚠️ {error}</p>
          <button onClick={fetchMessages} className={styles.retryButton}>
            {t("messageViewer.retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.messageViewer}>
      {/* Header with controls */}
      <div className={styles.viewerHeader}>
        <div className={styles.controls}>
          {/* Search */}
          <input
            type="text"
            placeholder={t("messageViewer.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />

          {/* Filter buttons */}
          <div className={styles.filterButtons}>
            <button
              className={`${styles.filterBtn} ${filterType === "all" ? styles.active : ""}`}
              onClick={() => setFilterType("all")}
            >
              {t("messageViewer.filters.all")} ({stats?.total || 0})
            </button>
            <button
              className={`${styles.filterBtn} ${filterType === "sms" ? styles.active : ""}`}
              onClick={() => setFilterType("sms")}
            >
              📱 {t("messageViewer.filters.sms")} ({stats?.sms || 0})
            </button>
            <button
              className={`${styles.filterBtn} ${filterType === "whatsapp" ? styles.active : ""}`}
              onClick={() => setFilterType("whatsapp")}
            >
              💬 {t("messageViewer.filters.whatsapp")} ({stats?.whatsapp || 0})
            </button>
          </div>

          {/* Refresh button */}
          <button
            className={styles.refreshButton}
            onClick={fetchMessages}
            disabled={loading}
          >
            🔄{" "}
            {loading
              ? t("messageViewer.refreshLoading")
              : t("messageViewer.refresh")}
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className={styles.statsBar}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>
                {t("messageViewer.stats.inbound")}:
              </span>
              <span className={styles.statValue}>{stats.inbound}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>
                {t("messageViewer.stats.outbound")}:
              </span>
              <span className={styles.statValue}>{stats.outbound}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>
                {t("messageViewer.stats.bot")}:
              </span>
              <span className={styles.statValue}>{stats.bot}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>
                {t("messageViewer.stats.manual")}:
              </span>
              <span className={styles.statValue}>{stats.manual}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className={styles.viewerContent}>
        {view === "conversations" ? renderConversations() : renderMessages()}
      </div>

      {/* Privacy notice */}
      <div className={styles.privacyNotice}>
        🔒 {t("messageViewer.privacyNotice")}
      </div>
    </div>
  );
}
