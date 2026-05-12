export async function generateReport(findings) {
  console.log("Key loaded:", import.meta.env.VITE_ANTHROPIC_API_KEY);

  const prompt = `You are a financial data quality auditor. Below is a list of data quality issues found in a loan portfolio dataset. For each issue, write a short compliance-style report entry with:
- Risk Implication: what could go wrong if this is not fixed
- Remediation: how to fix it

Keep the tone professional, like a BCBS 239 audit report.

Issues found:
${JSON.stringify(findings, null, 2)}

Return a JSON array where each item has:
- type
- severity  
- field
- row
- message
- risk_implication
- remediation

Return ONLY the JSON array, no markdown, no explanation.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5",
      max_tokens: 4000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  console.log("API response:", JSON.stringify(data));
  const text = data.content[0].text;
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}