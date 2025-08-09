let isLeft = true; // naprzemienny układ
let mediaRecorder;
let audioChunks = [];

const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const input = document.getElementById("messageInput");
const chat = document.getElementById("chat");

// Obsługa wysyłania tekstu
sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
});

function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, isLeft ? "left" : "right");
    isLeft = !isLeft;
    input.value = "";
}

function addMessage(content, side, isAudio = false) {
    const msg = document.createElement("div");
    msg.classList.add("message", side);

    if (isAudio) {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = content;
        msg.appendChild(audio);
    } else {
        msg.textContent = content;
    }

    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
}

// Obsługa nagrywania głosu
micBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        micBtn.classList.remove("recording");
        return;
    }

    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];

            mediaRecorder.ondataavailable = event => {
                audioChunks.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
                const audioUrl = URL.createObjectURL(audioBlob);
                addMessage(audioUrl, isLeft ? "left" : "right", true);
                isLeft = !isLeft;
            };

            mediaRecorder.start();
            micBtn.classList.add("recording");
        })
        .catch(err => {
            alert("Brak dostępu do mikrofonu: " + err);
        });
});