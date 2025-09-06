const express = require("express");
const fetch = require("node-fetch");

const app = express();
app.use(express.json());

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN; // از Environment Variables
const API_URL = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;
const PB_URL = process.env.PB_URL; // آدرس PocketBase

// گرفتن متن از PocketBase
async function getMessage(key) {
  const res = await fetch(`${PB_URL}/api/collections/messages/records?filter=(key="${key}")`);
  const data = await res.json();
  return data.items.length > 0 ? data.items[0].text : "❌ پیام پیدا نشد.";
}

// گرفتن منوی اصلی
async function getMainMenu() {
  const res = await fetch(`${PB_URL}/api/collections/ui/records`);
  const data = await res.json();

  return {
    keyboard: [
      [data.items.find(i => i.key === "label_start").value],
      [
        data.items.find(i => i.key === "label_info").value,
        data.items.find(i => i.key === "label_status").value
      ],
      [data.items.find(i => i.key === "label_about").value],
      [
        data.items.find(i => i.key === "label_channel").value,
        data.items.find(i => i.key === "label_support").value
      ]
    ],
    resize_keyboard: true
  };
}

// وبهوک تلگرام
app.post("/webhook", async (req, res) => {
  const message = req.body.message;
  if (!message) return res.sendStatus(200);

  const chatId = message.chat.id;
  const text = message.text;

  if (text === "/start") {
    const welcome = await getMessage("welcome_start");
    const mainMenu = await getMainMenu();

    await fetch(`${API_URL}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: welcome,
        reply_markup: mainMenu
      }),
    });
  }

  res.sendStatus(200);
});

app.listen(3000, () => console.log("Bot server is running on port 3000"));
