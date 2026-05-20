# 💬 WhatsApp Chat Intelligence Engine

## Deep NLP-Based Conversational Analytics Platform

A cutting-edge, AI-powered analytics platform that transforms exported WhatsApp chat files into deep behavioral intelligence insights using advanced Machine Learning and Natural Language Processing.

![Python](https://img.shields.io/badge/Python-3.9+-blue?logo=python)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react)
![Flask](https://img.shields.io/badge/Flask-3.0-green?logo=flask)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwindcss)
![ML](https://img.shields.io/badge/ML-NLP-orange?logo=tensorflow)

---

## 🎯 Features

### Core Analytics
- 📊 **Conversation Statistics** — Total messages, words, emojis, media, links, active users
- 📈 **Timeline Intelligence** — Daily/monthly/hourly activity graphs, peak detection
- ☁️ **Word & Emoji Clouds** — Top words, emoji frequency, custom stopword filtering

### AI & Machine Learning
- 💬 **Sentiment Analysis** — Positive/Negative/Neutral classification per message
- ❤️ **Emotion Detection** — Happy, Angry, Sad, Love, Fear detection
- 🚨 **Toxicity Detection** — Offensive language, hate speech, abuse patterns
- ⏳ **Response Time Intelligence** — Reply time analysis, conversation starters
- 🤖 **AI Reply Predictor** — LSTM-based smart reply suggestions

### Premium Analytics
- 💪 **Relationship Strength Score** — Bond strength metrics
- 🎭 **Personality Prediction** — Big Five personality traits
- 📉 **Mood Forecasting** — Sentiment trend analysis & prediction
- 🔄 **Sentiment Shift Detection** — Change point analysis
- 👥 **Group Chat Dominance Analysis** — Influence mapping & interaction patterns
- 📄 **PDF Report Export** — Comprehensive analytics report generation

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS 3.4, Recharts, Framer Motion |
| Backend | Python Flask, Flask-CORS |
| ML/NLP | scikit-learn, NLTK, TextBlob, TF-IDF, Logistic Regression |
| Database | SQLite (development) / MongoDB (production) |
| Export | PDF (jsPDF), CSV |

---

## 📂 Project Structure

```
whatsapp-analysis-with-ml/
├── frontend/                  # React Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API service layer
│   │   ├── hooks/             # Custom React hooks
│   │   └── utils/             # Utility functions
│   ├── public/
│   └── package.json
├── backend/                   # Flask Backend
│   ├── app.py                 # Main Flask application
│   ├── routes/                # API route handlers
│   ├── services/              # Business logic
│   ├── ml_models/             # ML model files
│   ├── utils/                 # Utility functions
│   └── uploads/               # Uploaded chat files
├── ml_models/                 # ML training scripts
│   ├── sentiment_model.py
│   ├── emotion_model.py
│   ├── toxicity_model.py
│   └── train_models.py
├── datasets/                  # Training datasets
├── docs/                      # Documentation
│   └── academic_report.md
├── requirements.txt           # Python dependencies
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
# Navigate to project root
cd "whatsapp Analysis with ML"

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Download NLTK data
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('vader_lexicon'); nltk.download('punkt_tab')"

# Train ML models (first time only)
python ml_models/train_models.py

# Start backend server
python backend/app.py
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Access the Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## 📖 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload WhatsApp chat file |
| GET | `/api/analytics/{session_id}` | Get full analytics |
| GET | `/api/sentiment/{session_id}` | Get sentiment analysis |
| GET | `/api/emotions/{session_id}` | Get emotion detection |
| GET | `/api/toxicity/{session_id}` | Get toxicity report |
| GET | `/api/timeline/{session_id}` | Get timeline data |
| GET | `/api/wordcloud/{session_id}` | Get word frequency data |
| GET | `/api/response-time/{session_id}` | Get response time analytics |
| GET | `/api/personality/{session_id}` | Get personality prediction |
| GET | `/api/mood-forecast/{session_id}` | Get mood forecast analytics |
| GET | `/api/sentiment-shifts/{session_id}` | Get sentiment shift detection |
| GET | `/api/group-dominance/{session_id}` | Get group dominance analysis |
| GET | `/api/export/csv/{session_id}` | Export as CSV |
| GET | `/api/export/json/{session_id}` | Export as JSON |

---

## 🧠 Machine Learning Models

### Sentiment Analysis
- **Algorithm**: Logistic Regression with TF-IDF features
- **Classes**: Positive, Negative, Neutral
- **Accuracy**: ~85%+

### Emotion Detection
- **Algorithm**: Multinomial Naive Bayes
- **Classes**: Happy, Angry, Sad, Love, Fear, Surprise
- **Features**: TF-IDF + Emoji features

### Toxicity Detection
- **Algorithm**: SVM with TF-IDF
- **Classes**: Toxic, Non-toxic
- **Features**: Linguistic patterns + keyword matching

---

## 📄 License

MIT License — Feel free to use for academic or personal projects.

---

## 👨‍💻 Author

Built as a Final Year Major Project — AI-Powered Conversational Analytics

---
