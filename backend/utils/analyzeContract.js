/**
 * Utility functions for contract analysis
 */

/**
 * Detect common risk patterns in smart contract code
 * @param {string} code - The contract source code
 * @returns {Array<string>} - List of detected risk flags
 */
export function detectRiskPatterns(code) {
  const riskFlags = [];
  
  // Check for common security risks
  if (code.includes("delegatecall")) {
    riskFlags.push("delegatecall detected - potential proxy risk");
  }
  
  if (code.includes("selfdestruct")) {
    riskFlags.push("self-destruct capability");
  }
  
  if (code.includes("onlyOwner")) {
    riskFlags.push("centralized ownership");
  }
  
  if (code.includes("withdrawAll") || code.includes("withdraw(")) {
    riskFlags.push("fund withdrawal function");
  }
  
  if (code.includes("tx.origin")) {
    riskFlags.push("tx.origin usage - phishing risk");
  }
  
  if (code.includes("call.value")) {
    riskFlags.push("low-level call detected");
  }
  
  return riskFlags;
}

/**
 * Calculate risk level based on flags
 * @param {Array<string>} riskFlags 
 * @param {boolean} verified 
 * @returns {string} - "Low", "Medium", or "High"
 */
export function calculateRiskLevel(riskFlags, verified) {
  if (!verified) return "High";
  if (riskFlags.length > 2) return "High";
  if (riskFlags.length > 0) return "Medium";
  return "Low";
}

/**
 * Format contract address for display
 * @param {string} address 
 * @returns {string}
 */
export function formatAddress(address) {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
