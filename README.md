# CF Problem Number Autofill

A lightweight Chrome extension that automatically fills the problem number on the Codeforces submit page, just like it used to work before.

## 🔧 Why this exists

Earlier, when you opened the Codeforces submit page after viewing a problem, the problem number (e.g., `2106A`) would be pre‑filled.  
At some point this behaviour broke, and now you have to manually type the number every time – or open the contest page separately to submit.  
This extension brings back the convenience.

## ✨ Features

- Automatically saves the problem number when you visit **any Codeforces problem page**
  - Supports `/problemset/problem/`, `/contest/`, `/gym/` URLs
- Fills the problem number input **on the submit page** instantly, even if Codeforces loads it dynamically
- Fires all necessary JavaScript events (`input`, `change`, etc.) so the submit button becomes active
- Shows a subtle toast notification confirming what was filled
- Never overwrites a manually typed number
- Clean popup with a “Clear saved problem” button

## 📦 Installation (Chrome)

1. **Download** or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Turn on **Developer mode** (top right toggle)
4. Click **Load unpacked** and select the extension folder (the one containing `manifest.json`)
5. Done! The extension is now active

> No need to reload – it works immediately on new tabs.

## 🚀 How to use

1. Go to any Codeforces problem page (e.g., `https://codeforces.com/problemset/problem/2106/A`)
2. Click the **Submit** button, or directly open the submit page
3. The problem number field will be **automatically filled** with the saved code
4. Write your solution and submit – no extra typing

## 🧠 How it works

- A **content script** watches for problem pages and extracts the contest ID + problem index
- The extracted ID (e.g., `2106A`) is saved in `chrome.storage.local`
- On the submit page, the script waits for the input field to appear (using a `MutationObserver` if needed) and fills it
- Synthetic input events are dispatched to ensure Codeforces’ own JavaScript picks up the change and enables the **Submit** button

## 🔐 Permissions

The extension only requests:

- `storage` – to remember the last problem number across tabs
- Host permissions for `https://codeforces.com/*` – to run the content script where needed

No data is ever sent anywhere. Everything stays local.

## 🛠 Contributing

Found a bug? Have an idea? Pull requests and issues are very welcome!

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add something amazing'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT – see the [LICENSE](LICENSE) file for details.
