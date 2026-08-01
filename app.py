from flask import Flask, render_template, request, jsonify
from utils.translator import translate_text
import time

app = Flask(__name__)

@app.route("/")
@app.route("/login")
def login():
    return render_template("login.html")

@app.route("/register")
def register():
    return render_template("register.html")

@app.route("/forgot-password")
def forgot_password():
    return render_template("forgot_password.html")

@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")

@app.route("/history")
def history():
    return render_template("history.html")

@app.route("/favorites")
def favorites():
    return render_template("favorites.html")

@app.route("/profile")
def profile():
    return render_template("profile.html")

@app.route("/settings")
def settings():
    return render_template("settings.html")

@app.route("/help")
def help_page():
    return render_template("help.html")

@app.route("/translate", methods=["POST"])
def translate():
    data = request.get_json()
    if not data:
        return jsonify({"success": False, "message": "No input provided"}), 400
        
    text = data.get("text")
    source = data.get("source", "auto")
    target = data.get("target", "en")
    
    if not text:
        return jsonify({"success": False, "message": "Text is empty"}), 400
        
    start_time = time.time()
    translated = translate_text(text, source, target)
    end_time = time.time()
    
    if translated:
        characters = len(text)
        words = len(text.split())
        translation_time = f"{(end_time - start_time):.2f} sec"
        
        return jsonify({
            "success": True, 
            "translated_text": translated,
            "source_language": source,
            "target_language": target,
            "characters": characters,
            "words": words,
            "translation_time": translation_time
        })
    else:
        return jsonify({"success": False, "message": "Translation failed"}), 500

if __name__ == "__main__":
    app.run(debug=True)