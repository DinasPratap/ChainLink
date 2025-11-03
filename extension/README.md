# ChainExplain Browser Extension

AI-powered protection against malicious smart contracts.

## 🚀 Installation

### 1. Start the Backend
```bash
cd backend
node server.js
```

### 2. Load Extension in Chrome/Brave

1. Open Chrome/Brave
2. Go to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `extension` folder
6. Extension is now installed! 🎉

## 🧪 Testing

1. Visit any Web3 site (like Uniswap, OpenSea)
2. Connect MetaMask
3. Try to approve a transaction
4. ChainExplain will analyze and show a warning!

## 📁 Structure

```
extension/
├── manifest.json          # Extension configuration
├── background/
│   └── service-worker.js  # Handles API calls
├── content/
│   └── content-script.js  # Injected into pages
├── injected/
│   └── injector.js        # Hooks window.ethereum
└── popup/
    ├── popup.html         # Extension popup UI
    └── popup.js           # Popup logic
```

## 🔧 How It Works

1. **Injector** hooks into `window.ethereum.request()`
2. **Content Script** receives transaction data
3. **Background Worker** calls your backend API
4. **Overlay** shows risk assessment
5. User decides to proceed or reject

## 🎯 Features

- ✅ Auto-detects MetaMask transactions
- ✅ Real-time contract analysis
- ✅ AI-powered risk assessment
- ✅ Beautiful warning overlays
- ✅ Works on ANY website
- ✅ No manual input needed

## 🐛 Debugging

Open DevTools in the extension:
- Right-click extension icon → "Inspect popup"
- Check console for logs
- Look for "ChainExplain" messages
