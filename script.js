/* =========================================================
   Banupriya – business card
   1) Share Card button
   2) Contact form (sends to Gmail through formsubmit.co)
   ========================================================= */

// ---- Your details used by this script (edit here) ----
const CARD_URL   = "https://banupriyakrishnan.github.io/banukriz/";
const CARD_TITLE = "Banupriya | Web Developer & Website Builder";
const CARD_TEXT  = "Neat, polished websites, built with care.";
const FORM_URL   = "https://formsubmit.co/ajax/bbabieunab@gmail.com";
const WHATSAPP   = "918056862946"; // country code + number, no + or spaces


/* ---------- 1) Share Card ---------- */
const shareBtn    = document.getElementById("share-btn");
const shareStatus = document.getElementById("share-status");

shareBtn.addEventListener("click", async () => {
  shareStatus.textContent = "";

  // Phones: open the built-in share menu
  if (navigator.share) {
    try {
      await navigator.share({ title: CARD_TITLE, text: CARD_TEXT, url: CARD_URL });
      return;
    } catch (err) {
      if (err.name === "AbortError") return; // visitor closed the menu
      // any other problem: fall through and copy the link instead
    }
  }

  // Computers: copy the link
  try {
    await navigator.clipboard.writeText(CARD_URL);
    shareStatus.textContent = "Link copied.";
  } catch {
    // Copy not allowed: show the link so it can be copied by hand
    shareStatus.textContent = "Copy this link: " + CARD_URL;
  }
});


/* ---------- 2) Contact form ---------- */
const form       = document.getElementById("contact-form");
const sendBtn    = document.getElementById("send-btn");
const formStatus = document.getElementById("form-status");
const nameBox    = document.getElementById("f-name");
const contactBox = document.getElementById("f-contact");
const messageBox = document.getElementById("f-message");

// Show a status message. type: "" (normal), "ok" (green) or "error" (red)
function setStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form-status" + (type ? " is-" + type : "");
}

// Turn line breaks and extra spaces into single spaces
function oneLine(value) {
  return value.replace(/\s+/g, " ").trim();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stay on the page

  const name    = oneLine(nameBox.value).slice(0, 80);
  const contact = oneLine(contactBox.value).slice(0, 100);
  const message = messageBox.value.trim().slice(0, 2000);

  // All three boxes must be filled
  if (!name || !contact || !message) {
    setStatus("Please fill in your name, email or phone, and message.", "error");
    const firstEmpty = !name ? nameBox : !contact ? contactBox : messageBox;
    firstEmpty.focus();
    return;
  }

  // What is sent to Gmail
  const data = {
    name: name,
    "email or phone": contact,
    message: message,
    _subject: "Website message from " + name,
    _template: "box",
    _captcha: "false"
  };

  // If they typed an email address, you can press Reply in Gmail
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
    data._replyto = contact;
  }

  // 1) Open WhatsApp with the message already typed in.
  //    Must happen straight away, or the browser blocks the new tab.
  const waText =
    "Hi Banupriya, I'm " + name + ".\n\n" +
    message + "\n\n" +
    "Contact: " + contact;
  const waUrl = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(waText);
  const waTab = window.open(waUrl, "_blank");
  if (waTab) waTab.opener = null;

  // 2) Also email a copy, in case they don't press Send in WhatsApp
  sendBtn.disabled = true;
  setStatus("Opening WhatsApp…", "");

  try {
    const response = await fetch(FORM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || String(result.success) !== "true") throw new Error("Not sent");
  } catch {
    // Email copy failed: WhatsApp is still the main way, so nothing to tell the visitor
  } finally {
    sendBtn.disabled = false;
  }

  if (waTab) {
    setStatus("WhatsApp opened. Press Send there to deliver your message. Thank you!", "ok");
    form.reset();
  } else {
    // New tab was blocked: go to WhatsApp in this tab instead
    window.location.href = waUrl;
  }
});
