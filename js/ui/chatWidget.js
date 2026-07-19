/*
  chatWidget.js
  --------------
  Chat UI wired to geminiChatService (real Gemini free-tier LLM when a
  key is set, rule-based fallback otherwise) plus geminiVisionService
  for photo-based thali logging. Photo analysis asks Gemini for a
  compact JSON id list (see geminiVisionService) rather than a prose
  description, then renders tappable "Add to thali" chips -- same
  confirm-before-log pattern the old image tab used, just powered by
  real food recognition instead of a generic object classifier.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function addMessage(list, role, text) {
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble chat-${role}`;
    bubble.textContent = text;
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
    return bubble;
  }

  function addImagePreview(list, dataUrl) {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble chat-user chat-image-bubble";
    const img = document.createElement("img");
    img.src = dataUrl;
    img.className = "chat-thali-preview";
    bubble.appendChild(img);
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
    return bubble;
  }

  function addMatchChips(list, matches, onAddFood) {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble chat-bot chat-match-bubble";

    if (matches.length === 0) {
      bubble.textContent = "Couldn't confidently match anything on that plate to the food list -- try the Log food tab to add items manually.";
      list.appendChild(bubble);
      list.scrollTop = list.scrollHeight;
      return;
    }

    const label = document.createElement("p");
    label.className = "chat-match-label";
    label.textContent = "Here's what I could identify -- tap to add:";
    bubble.appendChild(label);

    const chipRow = document.createElement("div");
    chipRow.className = "chat-match-chips";
    matches.forEach((m) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-match-chip";
      const confText = m.confidence != null ? ` (${m.confidence}%)` : "";
      chip.textContent = `+ ${m.food.name}${m.qty > 1 ? ` x${m.qty}` : ""}${confText}`;
      chip.addEventListener("click", () => {
        onAddFood(m.food, m.qty);
        chip.textContent = `Added: ${m.food.name}${m.qty > 1 ? ` x${m.qty}` : ""}`;
        chip.disabled = true;
        chip.classList.add("chat-match-chip-added");
      });
      chipRow.appendChild(chip);
    });
    bubble.appendChild(chipRow);
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
  }

  const MAX_DIMENSION = 1024; // px, longest side -- plenty for identifying plate items
  const JPEG_QUALITY = 0.72;

  // Downscales + recompresses to JPEG before it ever leaves the browser.
  // Phone photos are often 3-8MB raw; Netlify functions cap request
  // bodies at 6MB, and Gemini bills more tokens for bigger images, so
  // this keeps things well under both limits.
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > MAX_DIMENSION) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          } else if (height > MAX_DIMENSION) {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
          resolve({ dataUrl, base64: dataUrl.split(",")[1] });
        };
        img.onerror = () => reject(new Error("Couldn't decode that image file."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Couldn't read that image file."));
      reader.readAsDataURL(file);
    });
  }

  function render(container, getState, onAddFood) {
    container.innerHTML = `
      <h3 class="panel-title"><i class="ti ti-message-circle" aria-hidden="true"></i> Ask the nutrition bot</h3>
      <div class="chat-window">
        <div class="chat-list"></div>
        <div class="chat-input-row">
          <input type="file" accept="image/*" id="chat-photo-input" style="display:none" />
          <button class="chat-photo-btn" type="button" aria-label="Upload thali photo"><i class="ti ti-camera" aria-hidden="true"></i></button>
          <input type="text" class="chat-input" placeholder="e.g. how much iron do I need today?" />
          <button class="chat-send" aria-label="Send"><i class="ti ti-send" aria-hidden="true"></i></button>
        </div>
      </div>
    `;

    const list = container.querySelector(".chat-list");
    const input = container.querySelector(".chat-input");
    const send = container.querySelector(".chat-send");
    const photoBtn = container.querySelector(".chat-photo-btn");
    const photoInput = container.querySelector("#chat-photo-input");
    const history = [];

    addMessage(list, "bot", "Hi! Ask me about your protein/iron targets, today's score, any mess food item -- or tap the camera icon to log your thali from a photo.");

    async function handleSend() {
      const text = input.value.trim();
      if (!text) return;
      addMessage(list, "user", text);
      history.push({ role: "user", content: text });
      input.value = "";
      const thinking = addMessage(list, "bot", "...");
      const reply = await window.NutriApp.geminiChatService.answer(text, getState(), history.slice(0, -1));
      thinking.textContent = reply;
      history.push({ role: "assistant", content: reply });
      list.scrollTop = list.scrollHeight;
    }

    async function handlePhoto(file) {
      if (!file) return;
      const { dataUrl, base64 } = await fileToBase64(file);
      addImagePreview(list, dataUrl);
      const thinking = addMessage(list, "bot", "Looking at your thali...");

      try {
        const matches = await window.NutriApp.geminiVisionService.identifyThali(
          base64,
          "image/jpeg",
          getState().foodDatabase
        );
        thinking.remove();
        addMatchChips(list, matches, (food, qty) => {
          onAddFood(food, qty);
        });
      } catch (err) {
        // Surface the real reason instead of a vague message -- makes
        // it possible to actually diagnose key/quota/network issues
        // from the chat itself instead of needing devtools.
        thinking.textContent = `Couldn't read that photo (${err.message || "unknown error"}). You can still add items via the Log food tab.`;
      }
    }

    send.addEventListener("click", handleSend);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") handleSend(); });
    photoBtn.addEventListener("click", () => photoInput.click());
    photoInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      handlePhoto(file);
      photoInput.value = "";
    });
  }

  window.NutriApp.chatWidget = { render };
})();
