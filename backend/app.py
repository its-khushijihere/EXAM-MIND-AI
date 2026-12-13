
import os
from io import BytesIO

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from pypdf import PdfReader
from docx import Document

load_dotenv()

app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("Gemini API key not found in .env")

client = genai.Client(api_key=api_key)


def extract_text(file):
    filename = file.filename.lower()
    content = file.read()

    if filename.endswith(".txt"):
        return content.decode("utf-8")

    if filename.endswith(".pdf"):
        pdf = PdfReader(BytesIO(content))
        return "\n".join(
            page.extract_text() or "" for page in pdf.pages
        )

    if filename.endswith(".docx"):
        document = Document(BytesIO(content))
        return "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

    raise ValueError("Only PDF, DOCX and TXT files are supported.")


@app.route("/api/generate", methods=["POST"])
def generate_exam():
    try:
        uploaded_file = request.files.get("file")

        if not uploaded_file or not uploaded_file.filename:
            return jsonify({"error": "Please upload your notes."}), 400

        marks = request.form.get("marks", "50")
        difficulty = request.form.get("difficulty", "Medium")

        if not marks.isdigit() or not 1 <= int(marks) <= 100:
            return jsonify({"error": "Marks must be between 1 and 100."}), 400

        notes = extract_text(uploaded_file)

        if not notes.strip():
            return jsonify({"error": "No readable text found in the file."}), 400

        notes = notes[:12000]

        prompt = f"""
You are an expert exam paper generator.

Create an exam using ONLY the study notes below.

Total marks: {marks}
Difficulty: {difficulty}

Requirements:
- Generate clear, relevant questions.
- Assign marks to each question.
- Ensure the marks add up to exactly {marks}.
- Do not invent facts outside the notes.
- If the notes are insufficient, explain that limitation.

Study notes:
{notes}
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return jsonify({"exam": response.text})

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception as error:
        print("ERROR:", error)
        return jsonify({"error": "Exam generation failed. Check the backend terminal."}), 500


@app.route("/api/evaluate", methods=["POST"])
def evaluate_exam():
    try:
        uploaded_file = request.files.get("file")
        exam = request.form.get("exam", "")
        answers = request.form.get("answers", "")

        if not uploaded_file:
            return jsonify({"error": "Original notes are required."}), 400

        if not exam.strip() or not answers.strip():
            return jsonify({"error": "Exam and answers are required."}), 400

        notes = extract_text(uploaded_file)

        if not notes.strip():
            return jsonify({"error": "Could not read the original notes."}), 400

        prompt = f"""
You are an exam evaluator.

Evaluate the student's answers using ONLY the supplied study notes
and the generated examination.

GENERATED EXAM:
{exam}

STUDY NOTES:
{notes[:12000]}

STUDENT ANSWERS:
{answers}

Provide:
1. Marks awarded for each answer.
2. Total marks obtained and maximum marks.
3. What the student did correctly.
4. Mistakes and missing concepts.
5. Specific suggestions for improvement.
6. Topics the student should revise.

Do not award marks for unsupported claims.
Be fair and explain your marking.
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return jsonify({"evaluation": response.text})

    except Exception as error:
        print("EVALUATION ERROR:", error)
        return jsonify({"error": "Answer evaluation failed."}), 500

if __name__ == "__main__":
    app.run(port=5000, debug=True)
