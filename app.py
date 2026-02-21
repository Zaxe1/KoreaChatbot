import re
import random
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Logic moved to responses.py
from responses import TOPIC_RESPONSES, KEYWORD_MAP, LEVEL_RESPONSES

def contains_english(text):
    """Detects if a string contains any English alphabetic characters."""
    return bool(re.search(r'[a-zA-Z]', text))

def get_topic_response(text, level):
    """Identify topic based on keywords and return a relevant response."""
    # Check for keywords
    detected_topic = None
    for keyword, topic in KEYWORD_MAP.items():
        if keyword in text:
            detected_topic = topic
            break
    
    if detected_topic and detected_topic in TOPIC_RESPONSES:
        responses = TOPIC_RESPONSES[detected_topic]
        return random.choice(responses), detected_topic
    
    # Fallback to level-based general responses
    fallbacks = LEVEL_RESPONSES.get(level, LEVEL_RESPONSES[1])
    return random.choice(fallbacks), "General"

@app.route('/')
def home():
    """Serve the main chat interface."""
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_text = data.get('text', '').strip()
    level = int(data.get('level', 1))
    selected_topic = data.get('topic', 'General')
    
    if not user_text:
        return jsonify({"message": "Please say something!", "status": "warning"})

    # Check for English text
    if any(ord(c) < 128 for c in user_text) and not any(ord(c) > 128 for c in user_text):
        return jsonify({
            "message": "Please only type in Korean for practice! (한국어로만 입력해 주세요!)",
            "status": "warning"
        })

    # Logic: Prioritize selected_topic if it's not 'General'
    if selected_topic != 'General' and selected_topic in TOPIC_RESPONSES:
        responses = TOPIC_RESPONSES[selected_topic]
        # Check if user mentioned the topic or just use a random response from that topic
        response = get_topic_response(user_text)
        if not response:
            response = random.choice(responses)
        return jsonify({"message": response, "status": "success", "topic": selected_topic})

    # Fallback to general detection
    response = get_topic_response(user_text)
    
    # If no topic match, use level-based response
    if not response:
        response = random.choice(LEVEL_RESPONSES.get(level, LEVEL_RESPONSES[1]))

    return jsonify({"message": response, "status": "success"})

def get_topic_response(text):
    """Detects topic keywords and returns a relevant response."""
    for topic, keywords in KEYWORD_MAP.items():
        if any(keyword in text for keyword in keywords):
            return random.choice(TOPIC_RESPONSES[topic])
    return None

if __name__ == '__main__':
    print("K-Chat Bot local server running on http://127.0.0.1:5000")
    app.run(port=5000, debug=True)
