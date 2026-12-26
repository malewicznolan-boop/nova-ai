
const input = document.getElementById("messageInput");
const form = document.getElementById("chatForm");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const history = document.getElementById("history");
const sendButton = document.getElementById("sendButton");

let chats = JSON.parse(localStorage.getItem("nova_chats") || "[]");
let currentChat = null;

function saveChats() {
    localStorage.setItem("nova_chats", JSON.stringify(chats));
}

function createChat() {
    return {
        id: Date.now(),
        title: "Neuer Chat",
        messages: []
    };
}

function newChat() {
    const chat = createChat();
    chats.unshift(chat);
    currentChat = chat.id;
    saveChats();
    renderChat();
    renderHistory();

    if (window.innerWidth <= 650) {
        document.getElementById("sidebar").classList.remove("open");
    }
}

function getCurrentChat() {
    return chats.find(chat => chat.id === currentChat);
}

function renderChat() {
    const chat = getCurrentChat();

    messages.innerHTML = "";

    if (!chat || chat.messages.length === 0) {
        welcome.style.display = "block";
        return;
    }

    welcome.style.display = "none";

    chat.messages.forEach(message => {
        addMessageElement(message.role, message.content);
    });

    scrollToBottom();
}

function addMessageElement(role, content) {
    const row = document.createElement("div");
    row.className = "message " + (role === "user" ? "user" : "assistant");

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "U" : "N";

    const text = document.createElement("div");
    text.className = "message-content";
    text.textContent = content;

    row.appendChild(avatar);
    row.appendChild(text);
    messages.appendChild(row);
}

function renderHistory() {
    history.innerHTML = "";

    if (chats.length === 0) {
        history.innerHTML = '<div class="empty-history">Noch keine Chats</div>';
        return;
    }

    chats.forEach(chat => {
        const button = document.createElement("button");
        button.className = "history-item";
        button.textContent = chat.title;
        button.onclick = () => {
            currentChat = chat.id;
            renderChat();
            renderHistory();

            if (window.innerWidth <= 650) {
                document.getElementById("sidebar").classList.remove("open");
            }
        };

        if (chat.id === currentChat) {
            button.style.background = "#252039";
        }

        history.appendChild(button);
    });
}

function scrollToBottom() {
    const area = document.getElementById("chatArea");
    area.scrollTop = area.scrollHeight;
}

function addMessage(role, content) {
    const chat = getCurrentChat();
    if (!chat) return;

    chat.messages.push({ role, content });

    if (role === "user" && chat.messages.filter(m => m.role === "user").length === 1) {
        chat.title = content.slice(0, 28) || "Neuer Chat";
    }

    saveChats();
    renderChat();
    renderHistory();
}

async function getNovaResponse(message) {
    const text = message.toLowerCase();

    await new Promise(resolve => setTimeout(resolve, 600));

    if (text.includes("wer bist du")) {
        return "Ich bin NOVA, eine eigenständig entwickelte KI. Mein eigenes Gehirn wird gerade aufgebaut. 🧠";
    }

    if (text.includes("hallo") || text.includes("hi")) {
        return "Hey! 👋 Ich bin NOVA. Was möchtest du machen?";
    }

    if (text.includes("wie geht")) {
        return "Alles läuft! Ich bin bereit für deine nächste Nachricht. ✨";
    }

    if (text.includes("minecraft")) {
        return "Minecraft? Eine spannende Welt! Was hast du vor?";
    }

    if (text.includes("hilfe")) {
        return "Natürlich! Erzähl mir, wobei du Hilfe brauchst.";
    }

    return "Das ist interessant! Ich bin momentan noch in der Demo-Version. Mein eigenes KI-Modell wird später angeschlossen. 🧠";
}

async function sendMessage(message) {
    message = message.trim();

    if (!message) return;

    if (!currentChat || !getCurrentChat()) {
        newChat();
    }

    addMessage("user", message);

    input.value = "";
    input.style.height = "auto";
    sendButton.disabled = true;

    const chat = getCurrentChat();
    const response = await getNovaResponse(message);

    if (chat && getCurrentChat()?.id === chat.id) {
        addMessage("assistant", response);
    }

    sendButton.disabled = false;
    input.focus();
}

form.addEventListener("submit", event => {
    event.preventDefault();
    sendMessage(input.value);
});

input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 150) + "px";
});

function suggest(message) {
    sendMessage(message);
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function showSettings() {
    document.getElementById("settingsModal").classList.add("active");

    const savedName = localStorage.getItem("nova_username") || "";
    document.getElementById("username").value = savedName;
}

function hideSettings() {
    document.getElementById("settingsModal").classList.remove("active");
}

function saveSettings() {
    const name = document.getElementById("username").value.trim();
    localStorage.setItem("nova_username", name);

    const profileName = document.querySelector(".profile strong");
    profileName.textContent = name || "NOVA User";

    hideSettings();
}

function initialize() {
    if (chats.length > 0) {
        currentChat = chats[0].id;
    } else {
        const chat = createChat();
        chats.push(chat);
        currentChat = chat.id;
        saveChats();
    }

    const savedName = localStorage.getItem("nova_username");
    if (savedName) {
        document.querySelector(".profile strong").textContent = savedName;
    }

    renderChat();
    renderHistory();
}

initialize();
