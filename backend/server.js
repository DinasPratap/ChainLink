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
- Verified: ${verified}
- Risk Flags Detected: ${riskFlags.join(", ") || "None"}
- Contract Address: ${address}

CONTRACT CODE (truncated):
${code.slice(0, 7000)}

YOUR TASK:
1. Identify what this contract does in ONE simple sentence
2. Detect dangerous patterns: onlyOwner, delegatecall, withdrawAll, selfdestruct, mint without limits, proxy patterns
3. Rate risk as Low, Medium, or High:
   - High: Unverified OR critical exploits (delegatecall, withdrawAll, selfdestruct)
   - Medium: Verified but has risky owner functions
   - Low: Verified, standard token/contract, no suspicious functions
4. Provide user-friendly explanation (3-5 lines)

RESPOND IN THIS JSON FORMAT ONLY:
{
  "summary": "Simple explanation of what this contract does",
  "risk_level": "Low/Medium/High",
  "reason": "Why this risk level",
  "recommendation": "Should users interact with this contract?"
}

Keep it simple. Write for crypto beginners. No jargon.`;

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
      verified,
      risk_flags: riskFlags,
      risk_level: aiRiskLevel || riskLevel, // Use AI's risk level if available
      summary,
      ai_reason: aiReason,
      ai_recommendation: aiRecommendation,
    });
  } catch (err) {
    console.error("Error analyzing contract:", err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "ChainExplain backend is running" });
});

app.listen(PORT, () => console.log(`🚀 ChainExplain backend running on port ${PORT}`));
