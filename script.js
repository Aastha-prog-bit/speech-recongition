const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const repeatBtn = document.getElementById("repeatBtn");
const userText = document.getElementById("userText");
const aiText = document.getElementById("aiText");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.lang = "en-US";
recognition.continuous = false; // Set to false to prevent accidental loops
recognition.interimResults = false;

let isSpeaking = false;

startBtn.onclick = () => {
  startBtn.disabled = true;
  recognition.start();
  userText.textContent = "Listening... 🔴";
};

stopBtn.onclick = () => {
  recognition.stop();
  startBtn.disabled = false;
};

recognition.onresult = async (event) => {
  const transcript = event.results[0][0].transcript.trim();
  
  if (!transcript) return; // Don't send empty voice data

  userText.textContent = transcript;
  
  // Prevent calling API if AI is currently talking
  if (isSpeaking) return;

  aiText.textContent = "🤖 Thinking...";

  try {
    const response = await fetch("http://localhost:3000/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: transcript })
    });

    const data = await response.json();
    const reply = data.reply;

    aiText.textContent = reply;
    speak(reply);

  } catch (e) {
    aiText.textContent = "Error: Could not reach the server.";
    console.error(e);
  } finally {
    startBtn.disabled = false;
  }
};

recognition.onerror = (event) => {
  console.error("Speech Error:", event.error);
  userText.textContent = "Error: " + event.error;
  startBtn.disabled = false;
};

recognition.onend = () => {
  startBtn.disabled = false;
};

function speak(text) {
  isSpeaking = true;
  window.speechSynthesis.cancel(); // Stop any current speaking

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 1.0; 
  
  utterance.onend = () => { 
    isSpeaking = false; 
  };
  
  window.speechSynthesis.speak(utterance);
}

repeatBtn.onclick = () => {
  if (aiText.textContent !== "🤖 Thinking...") {
    speak(aiText.textContent);
  }
};

console.log("✅ Speech AI script loaded!");