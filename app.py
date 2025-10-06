from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv
from datetime import datetime

# Load token from .env
load_dotenv()
token = os.getenv("GITHUB_TOKEN")

app = Flask(__name__)
CORS(app)

def trim_description(text, word_limit=50):
    if not text:
        return "No description available."
    words = text.split()
    if len(words) > word_limit:
        return " ".join(words[:word_limit]) + "..."
    return text

def get_releases(owner, repo):
    url = f"https://api.github.com/repos/{owner}/{repo}/releases"
    headers = {"Authorization": f"token {token}"}
    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        return {"error": f"GitHub API error: {response.status_code}", "details": response.text}

    releases = response.json()
    if not releases:
        return []

    releases.sort(key=lambda r: r.get("published_at", ""), reverse=True)

    formatted = []
    for r in releases:
        author = r.get("author") or {}
        formatted.append({
            "tag_name": r.get("tag_name", "N/A"),
            "name": r.get("name", "N/A"),
            "body": trim_description(r.get("body", "")),
            "published_at": r.get("published_at"),
            "author": {
                "login": author.get("login", "N/A"),
                "html_url": author.get("html_url", "#"),
            }
        })
    return formatted

@app.route("/api/releases", methods=["GET"])
def releases_api():
    owner = request.args.get("owner", "facebook")
    repo = request.args.get("repo", "react")
    result = get_releases(owner, repo)

    if isinstance(result, dict) and "error" in result:
        return jsonify(result), 500
    return jsonify(result), 200

if __name__ == "__main__":
    app.run(debug=True)
