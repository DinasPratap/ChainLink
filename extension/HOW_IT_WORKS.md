# 🔍 How ChainExplain Works

## Current Flow:

### 1️⃣ You're on Uniswap (Connected to MetaMask)
```
Uniswap Website
  ↓
MetaMask Connected ✅
  ↓
Your wallet address shown
```

### 2️⃣ You Try to Swap Tokens
```
Click "Swap" button in Uniswap
  ↓
Uniswap calls: window.ethereum.request({
  method: 'eth_sendTransaction',
  params: [{
    to: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45', // Uniswap Router
    data: '0x...',  // Encoded swap data
    from: 'YOUR_ADDRESS',
    value: '0x0'
  }]
})
```

### 3️⃣ ChainExplain Intercepts! 🛡️
```
ChainExplain Injector detects the transaction
  ↓
Extracts contract address: 0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45
  ↓
Shows LOADING SCREEN
  ↓
Sends to Backend API: /analyze/0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45
  ↓
Backend fetches from Etherscan + AI analysis
  ↓
Returns: {
  contract_name: "UniversalRouter",
  risk_level: "Low",
  summary: "This is Uniswap's official router...",
  verified: true
}
  ↓
ChainExplain shows POPUP with analysis
```

### 4️⃣ You Decide
```
Option 1: Click "🛑 Reject Transaction"
  → Transaction is blocked
  → MetaMask never opens
  
Option 2: Click "✅ I Understand, Proceed"
  → Transaction continues
  → MetaMask opens for confirmation
  → You sign in MetaMask
```

## 📊 What Gets Analyzed:

✅ **Analyzed:**
- Token swaps (Uniswap, SushiSwap, etc.)
- Token approvals
- NFT mints
- Any contract interaction with `data` field

❌ **Not Analyzed:**
- Simple ETH transfers (no contract)
- Just connecting wallet (no transaction)

## 🧪 Testing:

### Test Button (Popup):
- Hardcoded to test USDT contract
- Just for demo purposes
- Click it to see if backend works

### Real Test (Uniswap):
1. Go to app.uniswap.org
2. Connect MetaMask
3. Try to swap ETH → USDT
4. **ChainExplain will intercept before MetaMask!**

## 🔍 Debug Console:

Open F12 on Uniswap and watch for:
```
🔐 ChainExplain: Injector loaded
✅ MetaMask detected, hooking into transactions...
👀 Monitoring these methods: [...]
🔍 Ethereum request: eth_sendTransaction
📝 Contract interaction detected!
   Contract: 0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45
   Data: 0x3593564c000000...
```

## 🎯 Key Files:

- `injected/injector.js` - Hooks window.ethereum (CONTRACT ADDRESS EXTRACTED HERE)
- `content/content-script.js` - Shows popup overlay
- `background/service-worker.js` - Calls backend API
- `backend/server.js` - Analyzes contract with AI
