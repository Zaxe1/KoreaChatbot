document.addEventListener('DOMContentLoaded', () => {
    const app = {
        currentLevel: 1,
        botResponses: {
            1: [
                "안녕하세요! 무엇을 도와드릴까요? (Hello! How can I help you?)",
                "만나서 반가워요! (Nice to meet you!)",
                "이름이 뭐예요? (What is your name?)",
                "한국어 공부 중이에요? (Are you studying Korean?)",
                "저는 한국어 챗봇입니다. (I am a Korean chat bot.)"
            ],
            2: [
                "오늘 하루는 어떠셨나요? (How was your day?)",
                "어떤 음식을 가장 좋아하세요? (What is your favorite food?)",
                "취미가 무엇인지 궁금해요. (I'm curious about your hobbies.)",
                "요즘 한국에서 인기 있는 주제를 아세요? (Do you know any popular topics in Korea these lately?)",
                "함께 더 복잡한 문장을 연습해 볼까요? (Shall we practice more complex sentences together?)"
            ],
            3: [
                "한국의 경제 성장에 대해 어떻게 생각하시나요? (What do you think about Korea's economic growth?)",
                "전통 문화와 현대 문화의 조화에 대해 토론해 봅시다. (Let's discuss the harmony between traditional and modern culture.)",
                "한류 열풍이 전 세계에 미치는 영향은 무엇일까요? (What is the impact of the Hallyu wave worldwide?)",
                "한국어의 존댓말 체계는 매우 흥미로운 주제입니다. (The Korean honorific system is a very interesting topic.)",
                "사회적 이슈에 대한 귀하의 견해를 듣고 싶습니다. (I'd like to hear your views on social issues.)"
            ]
        },

        init() {
            this.cacheDOM();
            this.bindEvents();
            this.updateLevelDisplay();
        },

        cacheDOM() {
            this.levelBtns = document.querySelectorAll('.level-btn');
            this.levelCards = document.querySelectorAll('.level-card');
            this.topicBtns = document.querySelectorAll('.topic-btn');
            this.welcomeScreen = document.getElementById('welcome-screen');
            this.chatMessages = document.getElementById('chat-messages');
            this.topicSelector = document.getElementById('topic-selector');
            this.userInput = document.getElementById('user-input');
            this.sendBtn = document.getElementById('send-btn');
            this.chatContainer = document.getElementById('chat-container');
        },

        bindEvents() {
            this.levelBtns.forEach(btn => {
                btn.addEventListener('click', (e) => this.setLevel(parseInt(e.currentTarget.dataset.level)));
            });

            this.levelCards.forEach(card => {
                card.addEventListener('click', (e) => this.startChat(parseInt(e.currentTarget.dataset.level)));
            });

            this.topicBtns.forEach(btn => {
                btn.addEventListener('click', (e) => this.setTopic(e.currentTarget.dataset.topic));
            });

            this.sendBtn.addEventListener('click', () => {
                this.handleSendMessage();
            });

            this.userInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSendMessage();
                }
            });
        },

        setLevel(level) {
            this.currentLevel = level;
            this.updateLevelDisplay();
            this.resetChat();
        },

        setTopic(topic) {
            this.currentTopic = topic;
            this.updateTopicDisplay();
            this.resetChat();
            this.addMessage("Bot", `Topic changed to: ${topic}. Let's discuss this!`);
        },

        updateTopicDisplay() {
            this.topicBtns.forEach(btn => {
                const isActive = btn.dataset.topic === this.currentTopic;
                btn.classList.toggle('active', isActive);
            });
        },

        startChat(level) {
            this.currentLevel = level;
            this.updateLevelDisplay();
            this.welcomeScreen.classList.add('hidden');
            this.chatMessages.classList.remove('hidden');
            this.topicSelector.classList.remove('hidden');
            this.addMessage("Bot", this.botResponses[this.currentLevel][0]);
            this.userInput.focus();
        },

        updateLevelDisplay() {
            this.levelBtns.forEach(btn => {
                const isActive = parseInt(btn.dataset.level) === this.currentLevel;
                btn.classList.toggle('active', isActive);
            });
        },

        resetChat() {
            this.chatMessages.innerHTML = '';
            if (!this.welcomeScreen.classList.contains('hidden')) return;
            this.addMessage("Bot", this.botResponses[this.currentLevel][0]);
        },

        handleSendMessage() {
            const text = this.userInput.value.trim();
            if (!text) return;

            this.userInput.value = '';
            this.addMessage("User", text);

            // Call Python Backend (using relative path now since served from same origin)
            fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    level: this.currentLevel
                })
            })
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'warning') {
                        this.addWarning(data.message);
                    } else {
                        this.addMessage("Bot", data.message);
                    }
                })
                .catch(err => {
                    console.error("Backend error:", err);
                    this.addWarning("Could not connect to Python backend.");
                });
        },

        addMessage(sender, text) {
            const msgDiv = document.createElement('div');
            msgDiv.className = `message ${sender.toLowerCase()}-message`;
            msgDiv.textContent = text;

            this.chatMessages.appendChild(msgDiv);
            this.scrollToBottom();
        },

        addWarning(text) {
            const warningDiv = document.createElement('div');
            warningDiv.className = 'warning-message';
            warningDiv.textContent = text;
            this.chatMessages.appendChild(warningDiv);
            this.scrollToBottom();
        },

        scrollToBottom() {
            this.chatContainer.scrollTo({
                top: this.chatContainer.scrollHeight,
                behavior: 'smooth'
            });
        }
    };

    app.init();
});
