# 🧠 ChainExplain

**AI-Powered Smart Contract Security Scanner**

ChainExplain is a real-time security tool that analyzes smart contracts before you interact with them. It automatically detects contract addresses when you connect your wallet or attempt a transaction, fetches contract data from the blockchain, explains it using AI, and displays a risk assessment popup before confirmation.

---

## 🎯 Features

- 🤖 **AI-Powered Analysis** - Uses Google Gemini to explain contract behavior
- 🔍 **Real-time Risk Detection** - Identifies common security vulnerabilities
- ⚠️ **Pre-Transaction Warnings** - Alerts before interacting with risky contracts
- 📊 **Contract Verification Check** - Validates if contracts are verified on Etherscan
- 🛡️ **Protection Against Scams** - Detects malicious patterns
- 💻 **Easy Integration** - Works with MetaMask and other Web3 wallets

---

## 📁 Project Structure

```
chainexplain/
 ├── backend/
 │   ├── server.js              # Express API server
 │   ├── package.json           # Backend dependencies
 │   ├── .env                   # Environment variables (API keys)
 │   ├── .env.example           # Example environment file
 │   └── utils/
 │       └── analyzeContract.js # Contract analysis utilities
 │
 ├── frontend/
 │   ├── index.html             # Main HTML page
 │   ├── script.js              # Frontend logic & wallet integration
 │   └── popup.css              # Styles for UI and popups
 │
 ├── README.md                  # This file
 └── .gitignore                 # Git ignore file
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ installed
- MetaMask or another Web3 wallet
- Etherscan API key (free at [etherscan.io](https://etherscan.io/apis))
- Google Gemini API key (free at [ai.google.dev](https://ai.google.dev/))

### Installation

1. **Clone or download this repository**

2. **Set up the Backend**

```bash
cd backend
npm install
```

3. **Configure API Keys**

The `.env` file has been created with your API keys:
- Etherscan API: `YJXPPR2JVVD7YJ62W4N6XBQ7UVD7RYZPFA`
- Gemini API: `AIzaSyCI0C0GS31BA4gqzJajLnDaFWIXpQ1oPbY`

4. **Start the Backend Server**

```bash
npm start
```

The server will run on `http://localhost:3000`

5. **Open the Frontend**

Simply open `frontend/index.html` in your browser, or serve it using:

```bash
cd frontend
python3 -m http.server 8000
# Then visit http://localhost:8000
```

---

## 🧪 How to Test

### Method 1: Test Mode (No Wallet Required)

1. Open the frontend in your browser
2. Scroll to the "Test Mode" section
3. Enter a contract address (e.g., `0xdAC17F958D2ee523a2206206994597C13D831ec7` - USDT)
4. Click "Analyze"
5. View the AI analysis popup

### Method 2: Live Wallet Protection

1. Make sure MetaMask is installed
2. Open the frontend
3. Click "Connect Wallet"
4. Approve the connection
5. Try sending a transaction to a smart contract
6. ChainExplain will intercept and analyze it before confirmation

---

## 🔧 API Endpoints

### `GET /analyze/:address`

Analyzes a smart contract address.

**Parameters:**
- `address` - Ethereum contract address (0x...)

**Response:**
```json
{
  "address": "0x...",
  "verified": true,
  "risk_flags": ["centralized ownership"],
  "risk_level": "Medium",
  "summary": "This contract appears to be a standard ERC-20 token..."
}
```

### `GET /health`

Check if the backend is running.

**Response:**
```json
{
  "status": "OK",
  "message": "ChainExplain backend is running"
}
```

---

## 🛡️ Risk Detection

ChainExplain automatically detects these security patterns:

| Pattern | Risk Level | Description |
|---------|-----------|-------------|
| Unverified contract | High | Source code not verified on Etherscan |
| `delegatecall` | High | Can execute arbitrary code from another contract |
| `selfdestruct` | High | Contract can be destroyed |
| `onlyOwner` | Medium | Centralized control by owner |
| `withdraw` functions | Medium | Can drain funds |
| `tx.origin` | Medium | Phishing vulnerability |

---

## 🎨 Customization

### Change Backend URL

In `frontend/script.js`, update:

```javascript
const API_BASE = "http://localhost:3000"; // Change to your deployed URL
```

### Adjust Risk Thresholds

In `backend/server.js`, modify the risk calculation:

```javascript
const riskLevel = riskFlags.length > 2 ? "High" : 
                  riskFlags.length > 0 ? "Medium" : 
                  "Low";
```

### Customize AI Prompts

Edit the prompt in `backend/server.js`:

```javascript
const aiPrompt = `You are a blockchain security assistant...`;
```

---

## 🌐 Deployment

### Deploy Backend (Railway/Heroku)

1. Push code to GitHub
2. Connect to Railway/Heroku
3. Set environment variables (ETHERSCAN_KEY, GEMINI_KEY)
4. Deploy

### Deploy Frontend (Vercel/Netlify)

1. Push frontend folder to GitHub
2. Connect to Vercel/Netlify
3. Update `API_BASE` in `script.js` to your backend URL
4. Deploy

---

## 📝 License

MIT License - feel free to use this for your own projects!

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

---

## ⚠️ Disclaimer

ChainExplain is a security tool to help identify risks, but it's not perfect. Always:
- Do your own research
- Never invest more than you can afford to lose
- Be cautious with new/unverified contracts
- Use at your own risk

---

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

Built with ❤️ for Web3 Security
