// Flowise API Integration with enhanced features and security
const FLOWISE_API_URL = "https://cloud.flowiseai.com/api/v1/prediction/7ee91846-5907-4b60-b22c-b4b5b5fc2156";

// Security configuration
const SECURITY_CONFIG = {
    maxMessageLength: 1000,
    maxMessagesPerMinute: 10,
    maxMessagesPerSession: 50,
    sessionTimeout: 5 * 60 * 1000, // 5 minutes
    minMessageInterval: 1000, // 1 second
    duplicateMessageWindow: 30000 // 30 seconds
};

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');

// Chat functionality with security features
class ChatBot {
    constructor() {
        this.isLoading = false;
        this.messageCount = 0;
        this.lastMessageTime = 0;
        this.messageHistory = [];
        this.sessionStartTime = Date.now();
        this.maxMessagesPerMinute = SECURITY_CONFIG.maxMessagesPerMinute;
        this.maxMessagesPerSession = SECURITY_CONFIG.maxMessagesPerSession;
        this.sessionTimeout = SECURITY_CONFIG.sessionTimeout;
        this.minMessageInterval = SECURITY_CONFIG.minMessageInterval;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupQuickActions();
        this.setupViewportHandling();
        this.setupSecurityChecks();
        // رسالة الترحيب ستبقى ظاهرة حتى يتفاعل المستخدم
    }

    setupSecurityChecks() {
        // فحص انتهاء صلاحية الجلسة كل دقيقة
        setInterval(() => {
            this.checkSessionTimeout();
        }, 60000);

        // تنظيف تاريخ الرسائل كل 5 دقائق
        setInterval(() => {
            this.cleanupMessageHistory();
        }, 300000);
    }

    checkSessionTimeout() {
        const currentTime = Date.now();
        if (currentTime - this.sessionStartTime > this.sessionTimeout) {
            this.handleSessionTimeout();
        }
    }

    handleSessionTimeout() {
        // إعادة تعيين الجلسة
        this.sessionStartTime = Date.now();
        this.messageCount = 0;
        this.messageHistory = [];
        this.lastMessageTime = 0;
        
        // إظهار رسالة للمستخدم
        this.addMessage('انتهت صلاحية الجلسة (5 دقائق). تم إعادة تعيين المحادثة.', 'bot');
        
        // إعادة تعيين معرف الجلسة
        localStorage.removeItem('chatSessionId');
    }

    cleanupMessageHistory() {
        const currentTime = Date.now();
        this.messageHistory = this.messageHistory.filter(msg => 
            currentTime - msg.timestamp < 300000 // الاحتفاظ بالرسائل من آخر 5 دقائق فقط
        );
    }

    validateMessage(message) {
        // فحص طول الرسالة
        if (message.length > SECURITY_CONFIG.maxMessageLength) {
            return { valid: false, error: `الرسالة طويلة جداً. الحد الأقصى ${SECURITY_CONFIG.maxMessageLength} حرف.` };
        }

        // فحص الرسائل الفارغة
        if (message.trim().length === 0) {
            return { valid: false, error: 'الرسالة فارغة.' };
        }

        // فحص الرسائل المتكررة
        if (this.isDuplicateMessage(message)) {
            return { valid: false, error: 'تم إرسال هذه الرسالة مؤخراً.' };
        }

        // فحص معدل الإرسال
        if (!this.checkRateLimit()) {
            return { valid: false, error: 'تم إرسال رسائل كثيرة. انتظر قليلاً.' };
        }

        // فحص عدد الرسائل في الجلسة
        if (this.messageCount >= this.maxMessagesPerSession) {
            return { valid: false, error: 'تم الوصول للحد الأقصى من الرسائل في هذه الجلسة.' };
        }

        return { valid: true };
    }

    isDuplicateMessage(message) {
        const recentMessages = this.messageHistory.filter(msg => 
            Date.now() - msg.timestamp < SECURITY_CONFIG.duplicateMessageWindow
        );
        
        return recentMessages.some(msg => 
            msg.text.toLowerCase().trim() === message.toLowerCase().trim()
        );
    }

    checkRateLimit() {
        const currentTime = Date.now();
        
        // فحص الفترة الزمنية بين الرسائل
        if (currentTime - this.lastMessageTime < this.minMessageInterval) {
            return false;
        }

        // فحص عدد الرسائل في الدقيقة
        const messagesInLastMinute = this.messageHistory.filter(msg => 
            currentTime - msg.timestamp < 60000
        ).length;

        return messagesInLastMinute < this.maxMessagesPerMinute;
    }

    setupEventListeners() {
        // Send button click
        sendButton.addEventListener('click', () => this.sendMessage());
        
        // Enter key press
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Input focus with strawberry red theme
        messageInput.addEventListener('focus', () => {
            messageInput.parentElement.style.borderColor = '#DC143C';
            messageInput.parentElement.style.boxShadow = '0 6px 25px rgba(220, 20, 60, 0.3)';
        });

        messageInput.addEventListener('blur', () => {
            messageInput.parentElement.style.borderColor = '#FFE0E0';
            messageInput.parentElement.style.boxShadow = '0 4px 20px rgba(220, 20, 60, 0.2)';
        });

        // Prevent zoom on input focus (mobile)
        messageInput.addEventListener('focus', () => {
            if (window.innerWidth <= 768) {
                document.querySelector('meta[name=viewport]').content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
            }
        });

        // Hide welcome message and starter prompts when user starts typing
        messageInput.addEventListener('input', () => {
            if (this.messageCount === 0 && messageInput.value.trim().length > 0) {
                this.hideWelcomeMessage();
                this.hideStarterPrompts();
            }
        });
    }

    setupQuickActions() {
        const starterPromptBtns = document.querySelectorAll('.starter-prompt-btn');
        starterPromptBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.getAttribute('data-question');
                messageInput.value = question;
                this.sendMessage();
                this.animateStarterPrompt(btn);
                // إخفاء قائمة Starter Prompts عند الضغط على أي منها
                this.hideStarterPrompts();
            });
        });
    }

    setupViewportHandling() {
        // Handle viewport changes
        window.addEventListener('resize', () => {
            this.adjustForViewport();
        });
        
        // Handle orientation change
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.adjustForViewport();
            }, 100);
        });
    }

    adjustForViewport() {
        // Adjust chat messages height for mobile
        if (window.innerHeight < 600) {
            document.querySelector('.chat-messages-container').style.height = 'calc(100vh - 200px)';
        } else {
            document.querySelector('.chat-messages-container').style.height = 'auto';
        }
    }

    hideWelcomeMessage() {
        // Hide welcome message only when user interacts with the bot
        const welcomeMessage = document.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.opacity = '0';
            welcomeMessage.style.transform = 'translateY(-20px)';
            welcomeMessage.style.transition = 'all 0.5s ease-out';
            setTimeout(() => {
                welcomeMessage.style.display = 'none';
            }, 500);
        }
    }

    hideStarterPrompts() {
        // Hide starter prompts container when user clicks on any prompt
        const starterPromptsContainer = document.querySelector('.starter-prompts-container');
        if (starterPromptsContainer) {
            starterPromptsContainer.style.opacity = '0';
            starterPromptsContainer.style.transform = 'translateY(-20px)';
            starterPromptsContainer.style.transition = 'all 0.5s ease-out';
            setTimeout(() => {
                starterPromptsContainer.style.display = 'none';
            }, 500);
        }
    }

    animateStarterPrompt(btn) {
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 150);
    }

    async sendMessage() {
        const message = messageInput.value.trim();
        if (!message || this.isLoading) return;

        // التحقق الأمني من الرسالة
        const validation = this.validateMessage(message);
        if (!validation.valid) {
            this.showErrorMessage(validation.error);
            return;
        }

        // Hide welcome message on first interaction
        if (this.messageCount === 0) {
            this.hideWelcomeMessage();
        }

        // تسجيل الرسالة في التاريخ
        this.recordMessage(message);
        
        // Add user message to chat
        this.addMessage(message, 'user');
        messageInput.value = '';
        this.messageCount++;
        this.lastMessageTime = Date.now();

        // Show typing indicator
        this.showTypingIndicator();

        // Add strawberry animation to send button
        this.animateSendButton();

        try {
            // Call Flowise API with session tracking
            const response = await this.queryFlowise(message);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add bot response
            const botMessage = response.answer || response.text || 'عذراً، لم أتمكن من فهم سؤالك. يرجى المحاولة مرة أخرى.';
            this.addMessage(botMessage, 'bot');

            // Track session data
            this.trackSessionData(message, botMessage);

        } catch (error) {
            console.error('Error calling Flowise API:', error);
            this.hideTypingIndicator();
            this.addMessage('عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.', 'bot');
        }
    }

    recordMessage(message) {
        this.messageHistory.push({
            text: message,
            timestamp: Date.now()
        });
    }

    showErrorMessage(errorMessage) {
        // إظهار رسالة خطأ مؤقتة
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10000;
            font-family: 'Cairo', sans-serif;
            box-shadow: 0 4px 15px rgba(244, 67, 54, 0.3);
            animation: slideInRight 0.3s ease-out;
        `;
        errorDiv.textContent = errorMessage;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(errorDiv);
            }, 300);
        }, 3000);
    }

    animateSendButton() {
        sendButton.style.transform = 'scale(1.1) rotate(15deg)';
        setTimeout(() => {
            sendButton.style.transform = 'scale(1) rotate(0deg)';
        }, 200);
    }

    async queryFlowise(question) {
        const response = await fetch(FLOWISE_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
    }

    addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = content;
        
        const messageTime = document.createElement('span');
        messageTime.className = 'message-time';
        messageTime.textContent = this.getCurrentTime();

        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        
        // Add chat feedback for bot messages
        if (sender === 'bot') {
            const feedback = document.createElement('div');
            feedback.className = 'message-feedback';
            
            const likeBtn = document.createElement('button');
            likeBtn.className = 'feedback-btn like';
            likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> مفيد';
            likeBtn.addEventListener('click', () => this.handleFeedback(messageDiv, 'like'));
            
            const dislikeBtn = document.createElement('button');
            dislikeBtn.className = 'feedback-btn dislike';
            dislikeBtn.innerHTML = '<i class="fas fa-thumbs-down"></i> غير مفيد';
            dislikeBtn.addEventListener('click', () => this.handleFeedback(messageDiv, 'dislike'));
            
            feedback.appendChild(likeBtn);
            feedback.appendChild(dislikeBtn);
            messageContent.appendChild(feedback);
        }
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        
        chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Add strawberry sparkle effect for bot messages
        if (sender === 'bot') {
            this.addStrawberrySparkle(messageDiv);
        }
    }

    addStrawberrySparkle(messageElement) {
        const sparkle = document.createElement('div');
        sparkle.className = 'strawberry-sparkle';
        sparkle.innerHTML = '✨';
        sparkle.style.position = 'absolute';
        sparkle.style.right = '-10px';
        sparkle.style.top = '10px';
        sparkle.style.fontSize = '12px';
        sparkle.style.animation = 'sparkle 2s ease-in-out infinite';
        sparkle.style.pointerEvents = 'none';
        
        messageElement.style.position = 'relative';
        messageElement.appendChild(sparkle);
        
        setTimeout(() => {
            sparkle.remove();
        }, 2000);
    }

    handleFeedback(messageElement, feedbackType) {
        const feedbackBtns = messageElement.querySelectorAll('.feedback-btn');
        const feedbackContainer = messageElement.querySelector('.message-feedback');
        
        // Remove active class from all buttons
        feedbackBtns.forEach(btn => btn.classList.remove('active'));
        
        // Add active class to clicked button
        const clickedBtn = feedbackContainer.querySelector(`.${feedbackType}`);
        clickedBtn.classList.add('active');
        
        // Disable all feedback buttons
        feedbackBtns.forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
        });
        
        // Show feedback confirmation
        const confirmation = document.createElement('div');
        confirmation.style.cssText = `
            position: absolute;
            top: -30px;
            right: 0;
            background: ${feedbackType === 'like' ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 0.8rem;
            z-index: 1000;
            animation: slideDown 0.3s ease-out;
            font-family: 'Cairo', sans-serif;
        `;
        confirmation.textContent = feedbackType === 'like' ? 'شكراً لك!' : 'سنحسن من إجابتنا';
        
        messageElement.style.position = 'relative';
        messageElement.appendChild(confirmation);
        
        setTimeout(() => {
            confirmation.remove();
        }, 2000);
        
        // Send feedback to server (optional)
        this.sendFeedbackToServer(feedbackType, messageElement);
    }

    async sendFeedbackToServer(feedbackType, messageElement) {
        try {
            // الحصول على نص الرسالة
            const messageText = messageElement.querySelector('.message-content p').textContent;
            
            // إرسال التقييم إلى Flowise
            const feedbackData = {
                question: messageText,
                feedback: feedbackType === 'like' ? 'positive' : 'negative',
                sessionId: this.getSessionId(),
                timestamp: new Date().toISOString(),
                source: 'UI'
            };

            // إرسال التقييم كرسالة منفصلة إلى Flowise
            const response = await fetch(FLOWISE_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: `[FEEDBACK] ${feedbackType.toUpperCase()}: "${messageText}"`,
                    sessionId: this.getSessionId(),
                    feedback: feedbackData
                })
            });

            if (response.ok) {
                console.log('Feedback sent successfully:', feedbackData);
                
                // حفظ التقييم محلياً أيضاً
                this.saveFeedbackLocally(feedbackData);
            } else {
                console.error('Failed to send feedback:', response.status);
            }
        } catch (error) {
            console.error('Error sending feedback:', error);
        }
    }

    saveFeedbackLocally(feedbackData) {
        // حفظ التقييمات محلياً
        const existingFeedback = JSON.parse(localStorage.getItem('chatFeedback') || '[]');
        existingFeedback.push(feedbackData);
        localStorage.setItem('chatFeedback', JSON.stringify(existingFeedback));
    }

    getSessionId() {
        // إنشاء أو استرجاع معرف الجلسة
        let sessionId = localStorage.getItem('chatSessionId');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('chatSessionId', sessionId);
        }
        return sessionId;
    }

    trackSessionData(userMessage, botMessage) {
        // تتبع بيانات الجلسة
        const sessionData = {
            sessionId: this.getSessionId(),
            userMessage: userMessage,
            botMessage: botMessage,
            timestamp: new Date().toISOString(),
            messageCount: this.messageCount
        };

        // حفظ في localStorage للتتبع المحلي
        const existingSessions = JSON.parse(localStorage.getItem('chatSessions') || '[]');
        existingSessions.push(sessionData);
        localStorage.setItem('chatSessions', JSON.stringify(existingSessions));

        console.log('Session data tracked:', sessionData);
    }


    showTypingIndicator() {
        this.isLoading = true;
        sendButton.disabled = true;
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-message';
        typingDiv.id = 'typingIndicator';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';

        const typingContent = document.createElement('div');
        typingContent.className = 'typing-indicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingContent.appendChild(dot);
        }

        typingDiv.appendChild(avatar);
        typingDiv.appendChild(typingContent);
        
        chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isLoading = false;
        sendButton.disabled = false;
        
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('ar-SA', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Utility functions
function formatMessage(text) {
    // Basic text formatting
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
}

// Initialize chat when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const chatBot = new ChatBot();
    // رسالة الترحيب ستبقى ظاهرة حتى يتفاعل المستخدم مع البوت
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // Page became visible, you could add logic here
        console.log('Page is now visible');
    }
});

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('Connection restored');
    // You could show a notification here
});

window.addEventListener('offline', () => {
    console.log('Connection lost');
    // You could show a notification here
});

// Export for potential use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ChatBot, queryFlowise };
}
