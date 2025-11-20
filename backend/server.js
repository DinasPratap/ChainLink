import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const ETHERSCAN_KEY = process.env.ETHERSCAN_KEY;
const GEMINI_KEY = process.env.GEMINI_KEY;

// Enable CORS for frontend
app.use(cors());
app.use(express.json());

app.get("/analyze/:address", async (req, res) => {
  const address = req.params.address;
  console.log(`📊 Analyzing contract: ${address}`);

  try {
    // Fetch contract info from Etherscan V2 API
    const info = await fetch(
      `https://api.etherscan.io/v2/api?chainid=1&module=contract&action=getsourcecode&address=${address}&apikey=${ETHERSCAN_KEY}`
    ).then((r) => r.json());

    console.log("Etherscan response status:", info.status);
    console.log("Etherscan message:", info.message);

    if (info.status !== "1") {
      console.error("Etherscan error:", info);
      return res.status(400).json({
        error: "Failed to fetch contract data",
        details: info.message || info.result
      });
    }

    const code = info.result[0]?.SourceCode || "";
    const verified = info.result[0]?.ABI !== "Contract source code not verified";
    const contractName = info.result[0]?.ContractName || "Unknown Contract";
    const compilerVersion = info.result[0]?.CompilerVersion || "Unknown";

    console.log("Contract name:", contractName);
    console.log("Contract verified:", verified);
    console.log("Source code length:", code.length);

    // Basic risk detection
    const riskFlags = [];
    if (!verified) riskFlags.push("Unverified contract");
    if (code.includes("delegatecall")) riskFlags.push("delegatecall detected");
    if (code.includes("onlyOwner")) riskFlags.push("centralized ownership");
    if (code.includes("withdrawAll")) riskFlags.push("fund drain function");
    if (code.includes("selfdestruct")) riskFlags.push("self-destruct capability");

    const aiPrompt = `You are a blockchain security analyst helping non-technical users understand smart contracts.

Analyze this Solidity contract and provide a security assessment.

CONTRACT METADATA:
- Contract Name: ${contractName}
- Contract Address: ${address}
- Verified: ${verified}
- Compiler: ${compilerVersion}
- Risk Flags Detected: ${riskFlags.join(", ") || "None"}

CONTRACT CODE (truncated):
${code.slice(0, 7000)}

YOUR TASK:
1. Identify what this contract does in ONE simple sentence
2. Detect dangerous patterns: onlyOwner, delegatecall, withdrawAll, selfdestruct, mint without limits, proxy patterns
3. Rate risk as Low, Medium, or High:
   - High: Unverified OR critical exploits (delegatecall, withdrawAll, selfdestruct)
   - Medium: Verified but has risky owner functions
   - Low: Verified, standard token/contract, no suspicious functions
4. Provide SPECIFIC pros and cons for THIS contract (not generic)
5. Give actionable recommendation

RESPOND IN THIS JSON FORMAT ONLY:
{
  "summary": "Simple explanation of what this contract does",
  "risk_level": "Low/Medium/High",
  "reason": "Why this risk level",
  "pros": ["Specific advantage 1", "Specific advantage 2", "Specific advantage 3"],
  "cons": ["Specific concern 1", "Specific concern 2", "Specific concern 3"],
  "recommendation": "Should users interact with this contract?"
}

Keep it simple. Write for crypto beginners. No jargon. Make pros/cons SPECIFIC to this contract.`;

    // Use Gemini API (2.5 Flash - Stable Version)
    console.log("Calling Gemini API...");
    const aiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: aiPrompt }],
            },
          ],
        }),
      }
    ).then((r) => r.json());

    console.log("Gemini API response received");

    let summary = "No summary available.";
    let aiRiskLevel = null;
    let aiReason = "";
    let aiRecommendation = "";
    let aiPros = [];
    let aiCons = [];

    const rawText = aiResp.candidates?.[0]?.content?.parts?.[0]?.text;

    if (rawText) {
      console.log("AI Raw Response:", rawText.slice(0, 200));

      // Try to parse JSON from the response
      try {
        // Extract JSON if wrapped in markdown code blocks
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const aiData = JSON.parse(jsonMatch[0]);
          summary = aiData.summary || rawText;
          aiRiskLevel = aiData.risk_level;
          aiReason = aiData.reason;
          aiRecommendation = aiData.recommendation;
          aiPros = aiData.pros || [];
          aiCons = aiData.cons || [];
        } else {
          summary = rawText;
        }
      } catch (parseErr) {
        console.warn("Could not parse AI JSON, using raw text");
        summary = rawText;
      }
    } else {
      console.error("No AI response text received");
      if (aiResp.error) {
        console.error("Gemini API Error:", aiResp.error);
        summary = `AI Analysis failed: ${aiResp.error.message}`;
      }
    }

    const riskLevel = riskFlags.length > 2 ? "High" : riskFlags.length > 0 ? "Medium" : "Low";

    res.json({
      address,
      contract_name: contractName,
      compiler_version: compilerVersion,
      verified,
      risk_flags: riskFlags,
      risk_level: aiRiskLevel || riskLevel, // Use AI's risk level if available
      summary,
      ai_reason: aiReason,
      ai_recommendation: aiRecommendation,
      ai_pros: aiPros,
      ai_cons: aiCons,
    });
  } catch (err) {
    console.error("Error analyzing contract:", err);
    res.status(500).json({ error: err.message });
  }
});

// Analyze dApp/website endpoint
app.post("/analyze-dapp", async (req, res) => {
  const { website, fullUrl } = req.body;
  console.log(`🌐 Analyzing dApp: ${website}`);

  try {
    const aiPrompt = `You are a Web3 security expert analyzing websites that request wallet connections.

WEBSITE INFORMATION:
- Domain: ${website}
- Full URL: ${fullUrl}

YOUR TASK:
Analyze this website and determine if it's safe to connect a crypto wallet to. Consider:
1. Is this a known legitimate Web3 platform? (Uniswap, OpenSea, Aave, etc.)
2. Are there common phishing patterns? (typosquatting like "unlswap" instead of "uniswap")
3. Is the domain suspicious? (random characters, unusual TLDs, etc.)
4. What type of dApp is this likely to be? (DEX, NFT marketplace, lending, etc.)
5. What SPECIFIC permissions would this type of dApp typically need?
6. What are the SPECIFIC risks of connecting to this particular site?

RESPOND IN THIS JSON FORMAT ONLY:
{
  "is_legitimate": true/false,
  "confidence": "High/Medium/Low",
  "platform_type": "DEX/NFT Marketplace/Lending/Gaming/Unknown",
  "known_platform_name": "Name if recognized, or null",
  "safety_summary": "2-3 sentence explanation for users",
  "warning_flags": ["list", "of", "concerns"] or [],
  "recommendation": "Connect/Proceed with Caution/Do Not Connect",
  "specific_permissions": ["Permission 1 this dApp needs", "Permission 2", "Permission 3"],
  "specific_risks": ["Risk 1 specific to this dApp", "Risk 2", "Risk 3"]
}

Make permissions and risks SPECIFIC to this dApp type and domain. Be helpful but cautious.`;

    const aiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: aiPrompt }] }],
        }),
      }
    ).then((r) => r.json());

    const rawText = aiResp.candidates?.[0]?.content?.parts?.[0]?.text;

    let analysis = {
      website,
      fullUrl,
      verified: false,
      safety_summary: "Unable to analyze this website. Proceed with caution.",
    };

    if (rawText) {
      try {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const aiData = JSON.parse(jsonMatch[0]);
          analysis = {
            website,
            fullUrl,
            is_legitimate: aiData.is_legitimate,
            confidence: aiData.confidence,
            platform_type: aiData.platform_type,
            known_platform_name: aiData.known_platform_name,
            safety_summary: aiData.safety_summary,
            warning_flags: aiData.warning_flags || [],
            recommendation: aiData.recommendation,
            specific_permissions: aiData.specific_permissions || [],
            specific_risks: aiData.specific_risks || [],
            verified: aiData.is_legitimate && aiData.confidence === "High",
          };
        }
      } catch (parseErr) {
        console.warn("Could not parse AI JSON for dApp analysis");
      }
    }

    res.json(analysis);
  } catch (err) {
    console.error("Error analyzing dApp:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "ChainExplain backend is running" });
});

app.listen(PORT, () => console.log(`🚀 ChainExplain backend running on port ${PORT}`));
