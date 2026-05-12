import { Animated, Keyboard, Easing } from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Modal, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Menu, Plus, Send, Copy, Share2, RefreshCw, X, Trash2, Pin, Edit2 } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import { chatApi } from '../services/api/chatApi';
import { ChatConversation, ChatMessage } from '../services/api/types/chat.types';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  kind?: 'rag' | 'rl' | 'unknown' | 'mixed';
}

export function ChatScreen() {
  const { isDark, colors } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // Refresh conversations when menu opens
  useEffect(() => {
    if (showMenu) {
      fetchConversations();
    }
  }, [showMenu]);

  const fetchConversations = async () => {
    setLoadingConversations(true);
    try {
      const convos = await chatApi.getConversations();
      setConversations(convos);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations([]);
    } finally {
      setLoadingConversations(false);
    }
  };

  const loadConversation = async (convId: string) => {
    setLoadingMessages(true);
    setConversationId(convId);
    setShowMenu(false);

    try {
      const msgs = await chatApi.getMessages(convId);
      // Convert API messages to local Message format
      const formattedMessages: Message[] = msgs.map((msg: ChatMessage) => ({
        id: msg.id,
        text: msg.content,
        isUser: msg.role === 'user',
        timestamp: msg.created_at ? new Date(msg.created_at) : new Date(),
      }));
      setMessages(formattedMessages);
    } catch (error) {
      console.error('Error loading conversation:', error);
      Alert.alert('Error', 'Failed to load conversation');
    } finally {
      setLoadingMessages(false);
    }
  };

  const deleteConversation = async (convId: string) => {
    try {
      await chatApi.deleteConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));

      // If deleted conversation is current, reset
      if (conversationId === convId) {
        setMessages([]);
        setConversationId(undefined);
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
      Alert.alert('Error', 'Failed to delete conversation');
    }
  };

  const togglePinConversation = async (convId: string, isPinned: boolean) => {
    try {
      await chatApi.togglePinConversation(convId, !isPinned);
      await fetchConversations(); // Refresh list
    } catch (error) {
      console.error('Error pinning conversation:', error);
      Alert.alert('Error', 'Failed to pin conversation');
    }
  };

  const renameConversation = async (convId: string, currentTitle: string) => {
    if (Platform.OS === 'android') {
      Alert.alert('Not supported', 'Renaming conversations is only supported on iOS in this version.');
      return;
    }

    Alert.prompt(
      'Rename Conversation',
      'Enter new title:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async (newTitle: string | undefined) => {
            if (newTitle && newTitle.trim()) {
              try {
                await chatApi.renameConversation(convId, newTitle.trim());
                await fetchConversations(); // Refresh list
              } catch (error) {
                console.error('Error renaming conversation:', error);
                Alert.alert('Error', 'Failed to rename conversation');
              }
            }
          }
        }
      ],
      'plain-text',
      currentTitle
    );
  };

  const handleSend = async () => {
    if (!inputText.trim() || loading) return;

    const userMessageText = inputText.trim();
    setInputText('');
    setLoading(true);

    // Add user message to UI immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      text: userMessageText,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // Show typing indicator
    setIsTyping(true);

    try {
      // Call the real backend API
      const response = await chatApi.sendMessage(
        userMessageText,
        conversationId
      );

      // Store conversation ID for future messages
      setConversationId(response.conversation_id);

      // Add bot replies (backend can return multiple)
      response.replies.forEach((reply, index) => {
        const botMessage: Message = {
          id: `${Date.now()}-${index}`,
          text: reply.content,
          isUser: false,
          timestamp: new Date(),
          kind: reply.kind as 'rag' | 'rl' | 'unknown' | 'mixed',
        };
        setMessages(prev => [...prev, botMessage]);
      });
    } catch (error: any) {
      console.error('Chat error:', error);
      
      // Add an offline fallback message instead of just an alert
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        text: 'Sorry, I cannot connect to the backend server right now. The AI assistant is currently offline.',
        isUser: false,
        timestamp: new Date(),
        kind: 'unknown',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputText('');
    setConversationId(undefined);
    setShowMenu(false);
  };

  const handleCopyMessage = (text: string) => {
    // In a real app, this would copy to clipboard
    console.log('Copied:', text);
  };

  const handleRegenerateResponse = () => {
    // In a real app, this would regenerate the last bot response
    console.log('Regenerating response...');
  };


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: 'transparent', borderBottomColor: 'transparent' }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowMenu(true)}
          >
            <Menu size={24} color="#1e293b" />
          </TouchableOpacity>
        </View>

        <View style={styles.headerCenter}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🤖</Text>
          </View>
          <View>
            <Text style={[styles.chatbotName, { color: isDark ? '#ffffff' : colors.text }]}>
              NUPal Assistant
            </Text>
            <Text style={styles.chatbotStatus}>Online</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.newChatIconButton}
            onPress={handleNewChat}
          >
            <Plus size={24} color="#3b82f6" />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {loadingMessages ? (
            <View style={styles.emptyState}>
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text style={[styles.loadingText, { marginTop: 16 }]}>Loading messages...</Text>
            </View>
          ) : messages.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyTitle}>Hi! I'm your AI assistant.</Text>
              <Text style={styles.emptySubtitle}>Ask me anything or start a conversation.</Text>
            </View>
          ) : (
            <>
              {messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageBubble,
                    message.isUser ? styles.userMessage : styles.botMessage,
                  ]}
                >
                  <Text style={message.isUser ? styles.userText : styles.botText}>
                    {message.text}
                  </Text>
                  {!message.isUser && (
                    <View style={styles.messageActions}>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleCopyMessage(message.text)}
                      >
                        <Copy size={14} color="#64748b" />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.actionButton}>
                        <Share2 size={14} color="#64748b" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleRegenerateResponse}
                      >
                        <RefreshCw size={14} color="#64748b" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
              {isTyping && (
                <View style={[styles.messageBubble, styles.botMessage]}>
                  <View style={styles.typingIndicator}>
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                  </View>
                </View>
              )}
            </>
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Message the assistant..."
            placeholderTextColor="#94a3b8"
            multiline
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim()}
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          >
            <Send size={20} color={inputText.trim() ? '#3b82f6' : '#94a3b8'} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuDrawer}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu</Text>
              <TouchableOpacity onPress={() => setShowMenu(false)}>
                <X size={24} color="#1e293b" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.menuNewChatButton}
              onPress={handleNewChat}
            >
              <Plus size={20} color="#ffffff" />
              <Text style={styles.menuNewChatText}>New Chat</Text>
            </TouchableOpacity>

            <View style={styles.historySection}>
              <Text style={styles.historySectionTitle}>Conversations</Text>
              {loadingConversations ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#3b82f6" />
                  <Text style={styles.loadingText}>Loading...</Text>
                </View>
              ) : conversations.length === 0 ? (
                <View style={styles.emptyHistoryContainer}>
                  <Text style={styles.emptyHistoryText}>No conversations yet</Text>
                </View>
              ) : (
                <ScrollView style={styles.historyList}>
                  {conversations.map((conversation: ChatConversation) => (
                    <View
                      key={conversation.id}
                      style={[
                        styles.historyItem,
                        conversationId === conversation.id && styles.historyItemActive
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.historyItemContent}
                        onPress={() => loadConversation(conversation.id)}
                      >
                        <Text style={styles.historyTitle}>{conversation.title}</Text>
                        <Text style={styles.historyTime}>
                          {new Date(conversation.updated_at).toLocaleDateString()}
                        </Text>
                      </TouchableOpacity>

                      <View style={styles.historyActions}>
                        <TouchableOpacity
                          style={styles.historyActionButton}
                          onPress={() => togglePinConversation(conversation.id, conversation.is_pinned || false)}
                        >
                          <Pin
                            size={16}
                            color={conversation.is_pinned ? '#3b82f6' : '#94a3b8'}
                            fill={conversation.is_pinned ? '#3b82f6' : 'none'}
                          />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.historyActionButton}
                          onPress={() => renameConversation(conversation.id, conversation.title)}
                        >
                          <Edit2 size={16} color="#94a3b8" />
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.historyActionButton}
                          onPress={() => {
                            Alert.alert(
                              'Delete Conversation',
                              'Are you sure?',
                              [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: () => deleteConversation(conversation.id)
                                }
                              ]
                            );
                          }}
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerLeft: {
    width: 40,
    alignItems: 'flex-start',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    width: 40,
    alignItems: 'flex-end',
  },
  headerButton: {
    padding: 4,
  },
  newChatIconButton: {
    padding: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
  },
  chatbotName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  chatbotStatus: {
    fontSize: 12,
    color: '#10b981',
  },
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#3b82f6',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  userText: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 20,
  },
  botText: {
    color: '#1e293b',
    fontSize: 14,
    lineHeight: 20,
  },
  messageActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  actionButton: {
    padding: 4,
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 4,
    padding: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#94a3b8',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 16 : 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
    fontSize: 14,
    color: '#1e293b',
    maxHeight: 100,
  },
  sendButton: {
    marginLeft: 8,
    padding: 12,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuDrawer: {
    width: '80%',
    height: '100%',
    backgroundColor: '#ffffff',
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  menuNewChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#3b82f6',
    margin: 16,
    padding: 14,
    borderRadius: 12,
    justifyContent: 'center',
  },
  menuNewChatText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  historySection: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  historySectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    padding: 16,
    paddingBottom: 8,
  },
  historyList: {
    paddingHorizontal: 16,
  },
  historyItem: {
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    marginBottom: 8,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  historyMessage: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 10,
    color: '#94a3b8',
  },
  loadingContainer: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748b',
  },
  emptyHistoryContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyHistoryText: {
    fontSize: 14,
    color: '#64748b',
  },
  historyItemActive: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 3,
    borderLeftColor: '#3b82f6',
  },
  historyItemContent: {
    flex: 1,
  },
  historyActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  historyActionButton: {
    padding: 4,
  },
});
