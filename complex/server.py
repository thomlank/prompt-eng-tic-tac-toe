from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import os, json
import openai
# Load environment variables
load_dotenv()

print("OpenAI library version:", openai.__version__)
# Initialize Flask
app = Flask(__name__, template_folder="templates", static_folder="static")
CORS(app)

# Initialize OpenAI client
client = OpenAI()

# Serve the game UI
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/ai_move", methods=["POST"])
def ai_move():
    data = request.get_json(force=True)
    board = data.get("board")
    ai_symbol = data.get("ai")
    player_symbol = data.get("player")
    difficulty = data.get("difficulty", "medium")

    # Difficulty-based temperature
    if difficulty == "hard":
        temperature = 0.3
        strategy_hint = "Play optimally using minimax logic; always block or win if possible."
    elif difficulty == "medium":
        temperature = 0.6
        strategy_hint = "Play reasonably but not always optimally."
    else:
        temperature = 0.9
        strategy_hint = "Make random valid moves with little strategy."

    # Prompt for OpenAI
    prompt = f"""
You are playing Tic Tac Toe as {ai_symbol}.
The current board is represented as a list of 9 cells (index 0–8): {board}
Empty cells are represented by spaces or empty strings.

The player is {player_symbol}.
Difficulty: {difficulty}.
{strategy_hint}

Return ONLY valid JSON in this format:
{{"move": <number 0–8>, "reason": "<short explanation>"}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=temperature,
            response_format={"type": "json_object"},  # valid in chat API
        )

        # Extract JSON text
        content = response.choices[0].message.content
        # Some SDKs wrap it in a list of dicts; normalize to string
        if isinstance(content, list):
            content = "".join([part.get("text", "") for part in content if isinstance(part, dict)])

        # Parse the JSON
        result = json.loads(content.strip())

    except Exception as e:
        print("AI error:", e)
        result = {"move": None, "reason": "Error getting move from AI"}

    return jsonify(result)



if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
