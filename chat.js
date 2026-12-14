const SUPABASE_URL = "https://c--d40c648a-f845-44af-b433-315b6c25cf31-prod.lovable.cloud";
const ANON_KEY = "sb_publishable_WsUvklVk70zAA6EDYFubTg_1M-xHEo7";

const $ = (id) => document.getElementById(id);
const history = [];

const style = document.createElement("style");
style.textContent = `
#msgs{overflow-y:auto;max-height:50vh;padding:8px}
#msgs .m{margin:6px 0;padding:8px 10px;border-radius:12px;max-width:85%;white-space:pre-wrap}
#msgs .u{background:#123C32;color:#fff;margin-left:auto}
#msgs .a{background:#F7F3EA;color:#123C32}`;
document.head.appendChild(style);

function add(role, text) {
  const d = document.createElement("div");
  d.className = "m " + (role === "user" ? "u" : "a");
  d.textContent = text;
  $("msgs").appendChild(d);
  $("msgs").scrollTop = $("msgs").scrollHeight;
  return d;
}

async function ask() {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/daisy-ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: ANON_KEY,
    },
    body: JSON.stringify({ messages: history.slice(-10) }),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return (await res.json()).reply;
}

document.addEventListener("click", (e) => {
  if (e.target.closest("#daisyFab")) {
    e.stopImmediatePropagation();
    const c = $("chat");
    c.hidden = !c.hidden;
    if (!c.hidden && !$("msgs").children.length) add("assistant", "Hi, I'm Daisy. How can I help you today?");
  } else if (e.target.closest("#chatClose")) {
    e.stopImmediatePropagation();
    $("chat").hidden = true;
  }
}, true);

document.addEventListener("submit", async (e) => {
  if (e.target.id !== "chatForm") return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const text = $("chatIn").value.trim();
  if (!text) return;
  $("chatIn").value = "";
  add("user", text);
  history.push({ role: "user", content: text });
  const wait = add("assistant", "…");
  try {
    const reply = await ask();
    wait.textContent = reply;
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    wait.textContent = "Daisy can't answer right now. Please try again, or use WhatsApp.";
    history.pop();
  }
}, true);
