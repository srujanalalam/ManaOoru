# 🌱 ManaOoru – Your Voice, Your Community

**ManaOoru** is a multilingual, voice-first civic complaint reporting platform that helps citizens report local community issues in their preferred language.

The platform makes civic participation more accessible by allowing users to submit complaints in Telugu, Hindi, or English using voice or text.

## 🚩 Problem Statement

Many citizens face difficulties reporting everyday civic problems such as:

- Garbage overflow
- Damaged roads
- Water supply issues
- Broken streetlights
- Drainage problems

Language barriers and complicated reporting processes can prevent people from communicating these issues effectively.

## 💡 Our Solution

ManaOoru provides a simple platform where citizens can report civic issues using their preferred language.

It combines speech recognition, language translation, and AI-based complaint classification to make complaint reporting easier and more accessible.

## ✨ Key Features

- **Multilingual Interface:** Supports Telugu, Hindi, and English.
- **Voice-Based Complaints:** Users can report issues through voice input.
- **Speech-to-Text:** Converts spoken complaints into text.
- **Language Translation:** Translates supported regional-language complaints into English.
- **AI Complaint Classification:** Automatically identifies complaint categories.
- **Complaint Management:** Allows users to submit and track complaints.
- **Complaint Status Tracking:** Displays complaint progress, including Pending, In Progress, and Resolved.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, Flask |
| Database | SQLite |
| Speech Recognition | Faster-Whisper |
| Language Translation | NLLB-200 |
| Machine Learning | Scikit-learn |
| Version Control | Git, GitHub |

## 🏗️ Project Structure

```text
ManaOoru/
│
├── mana ooru-frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── ManaOoru/
│   └── backend/
│       ├── app.py
│       ├── translator.py
│       ├── classifier.py
│       ├── database.py
│       ├── requirements.txt
│       └── test_classifier.py
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/srujanalalam/ManaOoru.git
cd ManaOoru
```

### 2. Set Up the Backend

Open a terminal:

```powershell
cd ManaOoru/backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```powershell
pip install -r requirements.txt
```

Start the Flask server:

```powershell
python app.py
```

The backend will run at:

`http://127.0.0.1:5000`

### 3. Set Up the Frontend

Open a **separate terminal** from the repository root:

```powershell
cd "mana ooru-frontend"
```

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the local URL shown in your terminal, usually:

`http://localhost:5173`

### 4. AI Model Downloads

The speech recognition and translation components may download their required models the first time they are used.

The initial download can take some time depending on your internet connection and system resources.

## 🔄 How It Works

1. The user selects a preferred language.
2. The user enters a civic complaint through voice or text.
3. Voice input is converted into text using Faster-Whisper.
4. Supported regional-language complaints are translated into English using NLLB-200.
5. The complaint is analyzed and classified using the machine-learning classifier.
6. The user can review and submit the complaint.
7. The submitted complaint can be tracked through its status.

## 🎯 Our Goal

Our goal is to make civic reporting more accessible and encourage citizens to actively participate in improving their communities.

## 🚀 Future Improvements

- Integration with real municipal authorities.
- Deployment for public access.
- Improved language recognition and translation accuracy.
- Location-based complaint reporting.
- Notifications for complaint status updates.
- Expansion to additional Indian languages.

## 👩‍💻 Contributors

Developed as a collaborative project for building accessible, technology-driven civic solutions.

## 📄 License

This project is currently available for educational and demonstration purposes.
