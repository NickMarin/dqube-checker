import { useState } from "react";
import FileUploader from "./components/FileUploader";
import { runChecks } from "./DataQualityEngine";
import { generateReport } from "./ReportGenerator";

const severityColor = (s) =>
  s === "high" ? "#ef4444" : s === "medium" ? "#f59e0b" : "#64748b";

const typeLabel = (t) =>
  ({ completeness: "COMPLETENESS", format: "FORMAT", duplicate: "DUPLICATE", business_rule: "BUSINESS RULE" }[t] || t.toUpperCase());

export default function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState(null);

  const handleData = async (data, name) => {
    setLoading(true);
    setReport(null);
    const findings = runChecks(data);
    const result = await generateReport(findings);
    setReport(result);
    setFileName(name);
    setLoading(false);
  };

  const high = report?.filter((r) => r.severity === "high").length || 0;
  const medium = report?.filter((r) => r.severity === "medium").length || 0;
  const low = report?.filter((r) => r.severity === "low").length || 0;

  return (
    <div style={{ background: "#0f172a", minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
      {/* Header */}
      <div style={{ background: "#0f172a", borderBottom: "1px solid #1e293b", padding: "20px 40px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ width: "10px", height: "10px", background: "#f59e0b", borderRadius: "2px" }} />
        <span style={{ color: "#f8fafc", fontWeight: "700", fontSize: "18px", letterSpacing: "0.05em" }}>dQube</span>
        <span style={{ color: "#475569", fontSize: "18px" }}>|</span>
        <span style={{ color: "#94a3b8", fontSize: "14px" }}>Data Quality & Compliance Engine</span>
      </div>

      <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto" }}>
        <FileUploader onDataLoaded={handleData} />

        {loading && (
          <div style={{ textAlign: "center", marginTop: "48px" }}>
            <div style={{ color: "#f59e0b", fontSize: "14px", letterSpacing: "0.1em" }}>ANALYZING DATASET...</div>
            <div style={{ color: "#475569", fontSize: "12px", marginTop: "8px" }}>Running BCBS 239 compliance checks</div>
          </div>
        )}

        {report && (
          <>
            {/* Summary cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", margin: "32px 0" }}>
              {[
                { label: "Total Issues", value: report.length, color: "#f8fafc" },
                { label: "High Severity", value: high, color: "#ef4444" },
                { label: "Medium Severity", value: medium, color: "#f59e0b" },
                { label: "Low Severity", value: low, color: "#64748b" },
              ].map((card) => (
                <div key={card.label} style={{ background: "#1e293b", borderRadius: "8px", padding: "20px", textAlign: "center" }}>
                  <div style={{ color: card.color, fontSize: "32px", fontWeight: "700" }}>{card.value}</div>
                  <div style={{ color: "#64748b", fontSize: "12px", marginTop: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{card.label}</div>
                </div>
              ))}
            </div>

            {/* File info */}
            <div style={{ color: "#475569", fontSize: "12px", marginBottom: "24px", letterSpacing: "0.05em" }}>
              AUDIT REPORT · {fileName?.toUpperCase()} · {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase()}
            </div>

            {/* Issue cards */}
            {report.map((item, i) => (
              <div key={i} style={{
                background: "#1e293b",
                border: `1px solid ${severityColor(item.severity)}33`,
                borderLeft: `4px solid ${severityColor(item.severity)}`,
                borderRadius: "8px",
                padding: "24px",
                marginBottom: "16px",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ background: "#0f172a", color: "#f59e0b", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "4px", letterSpacing: "0.05em" }}>
                      {typeLabel(item.type)}
                    </span>
                    <span style={{ color: severityColor(item.severity), fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      {item.severity}
                    </span>
                  </div>
                  <span style={{ color: "#475569", fontSize: "12px" }}>Row {item.row} · <span style={{ color: "#64748b" }}>{item.field}</span></span>
                </div>

                <p style={{ color: "#f8fafc", fontWeight: "600", marginBottom: "16px", fontSize: "15px" }}>{item.message}</p>

                <div style={{ background: "#0f172a", borderRadius: "6px", padding: "16px", marginBottom: "10px" }}>
                  <div style={{ color: "#ef4444", fontSize: "11px", fontWeight: "700", letterSpacing: "0.05em", marginBottom: "6px" }}>RISK IMPLICATION</div>
                  <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>{item.risk_implication}</p>
                </div>

                <div style={{ background: "#0f172a", borderRadius: "6px", padding: "16px" }}>
                  <div style={{ color: "#22c55e", fontSize: "11px", fontWeight: "700", letterSpacing: "0.05em", marginBottom: "6px" }}>REMEDIATION</div>
                  <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>{item.remediation}</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
