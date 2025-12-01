import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import Header from '../components/Header';
import { COLORS, FONTS, SPACING, SIZES } from '../constants/theme';
import { detectIntent, generateMenu, INTENTS } from '../services/assistEngine';
import { useAuth } from '../contexts/AuthContext';
import {
    detectKeywords,
    fetchTaskStats,
    fetchExpenseStats,
    fetchTicketStats,
    generateStatsMessage
} from '../services/assistKeywords';

const AssistScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([
        {
            id: '1',
            type: 'bot',
            text: "Hi! I'm your Gem Assistant. How can I help you today?\n\nTry asking about your tasks, expenses, or tickets! 😊",
            timestamp: new Date(),
        },
    ]);
    const [inputText, setInputText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const flatListRef = useRef(null);

    useEffect(() => {
        if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: true });
        }
    }, [messages]);

    const addMessage = (text, type = 'user', route = null) => {
        const newMessage = {
            id: Date.now().toString() + Math.random(),
            type,
            text,
            route,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const handleSend = () => {
        if (!inputText.trim() || isProcessing) return;

        addMessage(inputText, 'user');
        processCommand(inputText);
        setInputText('');
    };

    const processCommand = async (text) => {
        setIsProcessing(true);

        // Check for keywords FIRST
        const keywordInfo = detectKeywords(text);

        if (keywordInfo && user) {
            // Show loading
            const loadingId = Date.now().toString();
            addMessage('Fetching your stats...', 'bot');

            try {
                let stats;
                if (keywordInfo.keyword === 'tasks') {
                    stats = await fetchTaskStats(user.uid);
                } else if (keywordInfo.keyword === 'expenses') {
                    stats = await fetchExpenseStats(user.uid);
                } else if (keywordInfo.keyword === 'tickets') {
                    stats = await fetchTicketStats(user.uid);
                }

                const statsMessage = generateStatsMessage(keywordInfo.keyword, stats);

                setTimeout(() => {
                    addMessage(statsMessage, 'bot', keywordInfo.route);
                    setIsProcessing(false);
                }, 500);

                return;
            } catch (error) {
                console.error('Error fetching stats:', error);
                setTimeout(() => {
                    addMessage('Sorry, I couldn't fetch the stats right now.Please try again.', 'bot');
                    setIsProcessing(false);
                }, 500);
                return;
            }
        }

        // Original intent detection
        const result = detectIntent(text);

        setTimeout(() => {
            if (result.intent === INTENTS.SHOW_MENU) {
                addMessage(generateMenu(), 'bot');
            } else {
                addMessage(result.response, 'bot');
                handleNavigation(result.intent);
            }
            setIsProcessing(false);
        }, 500);
    };

    const handleNavigation = (intent) => {
        setTimeout(() => {
            switch (intent) {
                case INTENTS.GO_TO_TRENDS:
                    navigation.navigate('Trends');
                    break;
                case INTENTS.GO_TO_EXPENSES:
                case INTENTS.VIEW_EXPENSES:
                case INTENTS.ADD_EXPENSE:
                    navigation.navigate('Expenses');
                    break;
                case INTENTS.GO_TO_TASKS:
                case INTENTS.VIEW_TASKS:
                case INTENTS.ADD_TASK:
                    navigation.navigate('Tasks');
                    break;
                case INTENTS.GO_TO_TICKETS:
                case INTENTS.VIEW_TICKETS:
                case INTENTS.CREATE_TICKET:
                    navigation.navigate('Tickets');
                    break;
            }
        }, 1000);
    };

    const handleVoiceInput = async () => {
        setIsListening(true);
        addMessage("🎤 Voice input feature coming soon! For now, please type your commands.", 'bot');
        setIsListening(false);
    };

    const renderMessage = ({ item }) => {
        const isUser = item.type === 'user';

        return (
            <View style={[
                styles.messageContainer,
                isUser ? styles.userMessageContainer : styles.botMessageContainer,
            ]}>
                {!isUser && (
                    <View style={styles.botAvatar}>
                        <Ionicons name="chatbubbles" size={16} color={COLORS.white} />
                    </View>
                )}
                <View style={[
                    styles.messageBubble,
                    isUser ? styles.userBubble : styles.botBubble,
                ]}>
                    <Text style={[
                        styles.messageText,
                        isUser ? styles.userText : styles.botText,
                    ]}>
                        {item.text}
                    </Text>

                    {/* Navigation button if route exists */}
                    {item.route && !isUser && (
                        <TouchableOpacity
                            style={styles.navigateButton}
                            onPress={() => navigation.navigate(item.route)}
                        >
                            <Ionicons name="arrow-forward-circle" size={18} color={COLORS.white} />
                            <Text style={styles.navigateButtonText}>
                                Go to {item.route}
                            </Text>
                        </TouchableOpacity>
                    )}

                    <Text style={[
                        styles.timestamp,
                        isUser ? styles.userTimestamp : styles.botTimestamp,
                    ]}>
                        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                {isUser && (
                    <View style={styles.userAvatar}>
                        <Ionicons name="person" size={16} color={COLORS.white} />
                    </View>
                )}
            </View>
        );
    };

    const SuggestedActions = () => (
        <View style={styles.suggestedActions}>
            <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => {
                    setInputText('my tasks');
                    setTimeout(handleSend, 100);
                }}
            >
                <Ionicons name="clipboard" size={16} color={COLORS.primary} />
                <Text style={styles.suggestionText}>My Tasks</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => {
                    setInputText('my expenses');
                    setTimeout(handleSend, 100);
                }}
            >
                <Ionicons name="wallet" size={16} color={COLORS.primary} />
                <Text style={styles.suggestionText}>My Expenses</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => {
                    setInputText('my tickets');
                    setTimeout(handleSend, 100);
                }}
            >
                <Ionicons name="ticket" size={16} color={COLORS.primary} />
                <Text style={styles.suggestionText}>My Tickets</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <Header
                title="Assist"
                showMenu={true}
                onMenuPress={() => navigation.openDrawer()}
            />

            <View style={styles.chatContainer}>
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.messagesList}
                    showsVerticalScrollIndicator={false}
                />

                {messages.length <= 1 && <SuggestedActions />}
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={60}
            >
                <View style={styles.inputContainer}>
                    <TouchableOpacity
                        style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
                        onPress={handleVoiceInput}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name={isListening ? "mic" : "mic-outline"}
                            size={24}
                            color={isListening ? COLORS.error : COLORS.primary}
                        />
                    </TouchableOpacity>

                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Ask about tasks, expenses, or tickets..."
                        placeholderTextColor={COLORS.gray400}
                        multiline
                        maxLength={500}
                        editable={!isProcessing}
                        onSubmitEditing={handleSend}
                        onKeyPress={(e) => {
                            if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    />

                    <TouchableOpacity
                        style={[styles.sendButton, (!inputText.trim() || isProcessing) && styles.sendButtonDisabled]}
                        onPress={handleSend}
                        disabled={!inputText.trim() || isProcessing}
                        activeOpacity={0.7}
                    >
                        {isProcessing ? (
                            <ActivityIndicator size="small" color={COLORS.white} />
                        ) : (
                            <Ionicons name="send" size={20} color={COLORS.white} />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    chatContainer: {
        flex: 1,
    },
    messagesList: {
        padding: SPACING.lg,
        paddingBottom: SPACING.xl,
    },
    messageContainer: {
        flexDirection: 'row',
        marginBottom: SPACING.md,
        alignItems: 'flex-end',
    },
    userMessageContainer: {
        justifyContent: 'flex-end',
    },
    botMessageContainer: {
        justifyContent: 'flex-start',
    },
    botAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.sm,
    },
    userAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.info,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: SPACING.sm,
    },
    messageBubble: {
        maxWidth: '75%',
        padding: SPACING.md,
        borderRadius: SIZES.radiusMD,
    },
    userBubble: {
        backgroundColor: COLORS.primary,
        borderBottomRightRadius: 4,
    },
    botBubble: {
        backgroundColor: COLORS.white,
        borderBottomLeftRadius: 4,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
            },
            android: {
                elevation: 2,
            },
            web: {
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
            },
        }),
    },
    messageText: {
        fontSize: FONTS.body,
        lineHeight: 20,
    },
    userText: {
        color: COLORS.white,
    },
    botText: {
        color: COLORS.textPrimary,
    },
    navigateButton: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: SIZES.radiusSM,
        marginTop: SPACING.sm,
        gap: SPACING.xs,
    },
    navigateButtonText: {
        color: COLORS.white,
        fontSize: FONTS.bodySmall,
        fontWeight: FONTS.weightSemiBold,
    },
    timestamp: {
        fontSize: FONTS.tiny,
        marginTop: SPACING.xs,
    },
    userTimestamp: {
        color: 'rgba(255, 255, 255, 0.7)',
        textAlign: 'right',
    },
    botTimestamp: {
        color: COLORS.textLight,
    },
    suggestedActions: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.lg,
        paddingVertical: SPACING.md,
        gap: SPACING.sm,
        flexWrap: 'wrap',
    },
    suggestionChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: SIZES.radiusFull,
        borderWidth: 1,
        borderColor: COLORS.primary,
        gap: SPACING.xs,
    },
    suggestionText: {
        fontSize: FONTS.bodySmall,
        color: COLORS.primary,
        fontWeight: FONTS.weightMedium,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: SPACING.md,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        alignItems: 'center',
        gap: SPACING.sm,
    },
    voiceButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    voiceButtonActive: {
        backgroundColor: COLORS.errorLight,
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.gray100,
        borderRadius: SIZES.radiusMD,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        fontSize: FONTS.body,
        color: COLORS.textPrimary,
        maxHeight: 100,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: COLORS.gray300,
    },
});

export default AssistScreen;
