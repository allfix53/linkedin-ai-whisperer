const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

let currentApiKey = "";

const setupSection = document.getElementById("setupSection");
const mainSection = document.getElementById("mainSection");
const apiKeyInput = document.getElementById("apiKeyInput");
const saveKeyBtn = document.getElementById("saveKeyBtn");
const changeKeyBtn = document.getElementById("changeKeyBtn");

const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const resultArea = document.getElementById("resultArea");
const statusText = document.getElementById("statusText");

function setStatus(message, type = "neutral") {
  statusText.textContent = message;
  statusText.classList.remove("error", "success");
  if (type === "error") statusText.classList.add("error");
  if (type === "success") statusText.classList.add("success");
}

function showSetup() {
  setupSection.style.display = "block";
  mainSection.style.display = "none";
}

function showMain() {
  setupSection.style.display = "none";
  mainSection.style.display = "block";
}

async function loadApiKey() {
  const result = await chrome.storage.local.get("gemini_api_key");
  if (result.gemini_api_key) {
    currentApiKey = result.gemini_api_key;
    showMain();
  } else {
    showSetup();
  }
}

async function saveApiKey() {
  const key = apiKeyInput.value.trim();
  if (!key) {
    alert("Please enter a valid API Key.");
    return;
  }
  await chrome.storage.local.set({ gemini_api_key: key });
  currentApiKey = key;
  showMain();
}

async function changeApiKey() {
  await chrome.storage.local.remove("gemini_api_key");
  currentApiKey = "";
  apiKeyInput.value = "";
  showSetup();
}

// This function runs in the context of the LinkedIn tab
function scrapeLinkedInProfileText() {
  // Best-effort extraction of visible, relevant profile content
  const selectors = [
    "main",
    "section",
    "div.pv-top-card",
    "div.pv-about-section",
    "section#experience",
    "section#education",
    "section#skills",
    "div.profile-detail"
  ];

  let collectedText = "";

  selectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      const style = window.getComputedStyle(el);
      if (style && style.display !== "none" && style.visibility !== "hidden") {
        collectedText += " " + (el.innerText || "").trim();
      }
    });
  });

  // Fallback to body text if selectors return too little
  if (!collectedText || collectedText.trim().length < 300) {
    collectedText = document.body.innerText || "";
  }

  // Limit size to keep the prompt reasonable
  const maxChars = 6000;
  if (collectedText.length > maxChars) {
    collectedText = collectedText.slice(0, maxChars);
  }

  return collectedText;
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tab;
}

async function getProfileTextFromActiveTab() {
  const tab = await getActiveTab();
  if (!tab || !/^https:\/\/(www\.)?linkedin\.com\/.*\/?$/.test(tab.url || "")) {
    throw new Error("Please open a LinkedIn profile page before generating.");
  }

  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeLinkedInProfileText
  });

  if (!result || !result.result) {
    throw new Error("Unable to read profile content from this page.");
  }

  return result.result;
}

async function callGemini(profileText) {
  if (!currentApiKey) {
    throw new Error("API Key is missing. Please configure it.");
  }

  const systemPrompt = 
  "You are an expert LinkedIn networking assistant helping a user send personalized, " +
  "Based on the profile text below, write a 2-sentence invite (max 300 chars).\n" +
  "RULES:\n" +
  "1. Use Bahasa Indonesia if the profile is in Indonesian; otherwise, use English.\n" +
  "2. Address them using a respectful title (Pak/Ibu/Mas/Mba for ID, or Mr./Ms. for EN) based on their profile context.\n" +
  "3. Mention one specific skill or achievement.\n" +
  "4. Use first person ('I'/'Saya'), keep it authentic, respectful and non-salesy.\n\n" +
  "PROFILE CONTENT:\n" + profileText;

  const body = {
    contents: [
      {
        parts: [
          {
            text: systemPrompt
          }
        ]
      }
    ]
  };

  const url = `${GEMINI_ENDPOINT}?key=${encodeURIComponent(currentApiKey)}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Gemini API error (${response.status}): ${
        errorText || response.statusText
      }`
    );
  }

  const data = await response.json();

  try {
    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      "No suggestion returned. Try again.";
    return text;
  } catch (e) {
    throw new Error("Unexpected response format from Gemini API.");
  }
}

async function handleGenerateClick() {
  setStatus("Reading LinkedIn profile and talking to Gemini…");
  generateBtn.disabled = true;
  copyBtn.disabled = true;
  resultArea.value = "";

  try {
    const profileText = await getProfileTextFromActiveTab();
    const invitation = await callGemini(profileText);

    resultArea.value = invitation;
    setStatus("Invitation generated. Review and personalize if needed.", "success");
    copyBtn.disabled = false;
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Something went wrong while generating.", "error");
    resultArea.value =
      "Error: " + (err.message || "Unable to generate invitation.");
  } finally {
    generateBtn.disabled = false;
  }
}

function handleCopyClick() {
  const text = resultArea.value.trim();
  if (!text) return;

  navigator.clipboard
    .writeText(text)
    .then(() => {
      setStatus("Copied to clipboard. Paste into your LinkedIn invite.", "success");
    })
    .catch(() => {
      setStatus("Could not copy automatically. Please select and copy manually.", "error");
    });
}

document.addEventListener("DOMContentLoaded", () => {
  loadApiKey();
  saveKeyBtn.addEventListener("click", saveApiKey);
  changeKeyBtn.addEventListener("click", changeApiKey);
  generateBtn.addEventListener("click", handleGenerateClick);
  copyBtn.addEventListener("click", handleCopyClick);
});