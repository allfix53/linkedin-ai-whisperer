# LinkedIn AI Whisperer 🤫

**LinkedIn AI Whisperer** is a Chrome Extension that helps you write personalized, non-salesy connection requests in seconds. It uses Google's Gemini AI to analyze the LinkedIn profile you are viewing and draft a custom invitation based on their skills and experience.

## ✨ Features

- **Context-Aware**: Reads the profile's visible text (About, Experience, Skills, etc.) to generate relevant messages.
- **Smart Language Detection**: Automatically writes in **Bahasa Indonesia** or **English** based on the profile's language.
- **Secure**: Your API Key is stored locally in your browser (`chrome.storage.local`) and is never shared or hardcoded.
- **Privacy First**: No data is sent to any server other than the Gemini API for generation.

## 🚀 Installation

Since this is a developer extension, you can install it manually:

1.  Clone or download this repository.
2.  Open Chrome and go to `chrome://extensions`.
3.  Enable **Developer mode** (toggle in the top-right corner).
4.  Click **Load unpacked**.
5.  Select the folder containing this project (where `manifest.json` is located).

## 🔑 Setup

1.  **Get a Gemini API Key**:
    - Visit [Google AI Studio](https://aistudio.google.com/app/apikey) and create a free API key.
2.  **Configure the Extension**:
    - Click the extension icon in your Chrome toolbar.
    - Paste your API Key into the setup field.
    - Click **Save API Key**.

## 📖 How to Use

1.  Navigate to a LinkedIn profile you want to connect with.
2.  Click the **LinkedIn AI Whisperer** icon.
3.  Click **Generate**.
4.  The AI will draft a polite, personalized 2-sentence invitation.
5.  Click **Copy**, then paste it into your LinkedIn connection request Note!

## 🛠️ Built With

- **Google Gemini API** (Flash model) for ultra-fast text generation.
- **Chrome Extension Manifest V3** compliant.
- **Vanilla JS/CSS** for lightweight performance.

## 📝 License

This project is open-source. Feel free to modify and improve it!
