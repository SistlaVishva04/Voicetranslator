from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
from dotenv import load_dotenv
import os
load_dotenv()
# ==== CONFIGURATION ====
API_KEY=os.getenv("GEMINI_KEY")

genai.configure(api_key=API_KEY)
model = genai.GenerativeModel("gemini-2.0-flash")

# ==== APP SETUP ====
app = Flask(__name__)
CORS(app)

@app.route('/api/translate', methods=['POST'])
def translate():
    data = request.get_json()

    text = data.get('text')
    from_lang = data.get('fromLanguage')
    to_lang = data.get('toLanguage')

    if not text or not to_lang:
        return jsonify({'error': 'Missing text or target language'}), 400

    prompt = f"Translate this from {from_lang or 'English'} to {to_lang}:\n\n{text}  make sure just t ranslate the text and nothing else"

    try:
        response = model.generate_content(prompt)
        translated_text = response.text.strip()

        return jsonify({
            "translatedText": translated_text,
            "confidence": 1.0
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Optional: Save history endpoint (not necessary for now)
@app.route('/api/translations/history', methods=['POST'])
def save_history():
    data = request.get_json()
    print("Saving translation history (optional):", data)
    return jsonify({"status": "saved"}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3001, debug=True)
