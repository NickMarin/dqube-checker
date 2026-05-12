const BUSINESS_RULES = [
  {
    field: "amount",
    check: (val) => parseFloat(val) > 0,
    severity: "high",
    message: "Loan amount must be positive",
  },
  {
    field: "interest_rate",
    check: (val) => parseFloat(val) >= 0.1 && parseFloat(val) <= 30,
    severity: "high",
    message: "Interest rate must be between 0.1% and 30%",
  },
  {
    field: "credit_score",
    check: (val) => parseFloat(val) >= 300 && parseFloat(val) <= 850,
    severity: "medium",
    message: "Credit score must be between 300 and 850",
  },
];

const IBAN_REGEX = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{4}[0-9]{7}([A-Z0-9]?){0,16}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function runChecks(data) {
  const findings = [];
  const today = new Date();

  // Completeness
  data.forEach((row, i) => {
    Object.entries(row).forEach(([field, value]) => {
      if (value === "" || value === null || value === undefined) {
        findings.push({
          type: "completeness",
          severity: "high",
          field,
          row: i + 2,
          value: "(empty)",
          message: `Missing value in field "${field}"`,
        });
      }
    });
  });

  // Duplicates
  const seen = new Map();
  data.forEach((row, i) => {
    const key = JSON.stringify(row);
    if (seen.has(key)) {
      findings.push({
        type: "duplicate",
        severity: "high",
        field: "all fields",
        row: i + 2,
        value: row.loan_id,
        message: `Row is an exact duplicate of row ${seen.get(key) + 2}`,
      });
    } else {
      seen.set(key, i);
    }
  });

  // Format violations
  data.forEach((row, i) => {
    if (row.iban && !IBAN_REGEX.test(row.iban)) {
      findings.push({
        type: "format",
        severity: "medium",
        field: "iban",
        row: i + 2,
        value: row.iban,
        message: "IBAN format is invalid",
      });
    }

    ["issue_date", "maturity_date", "client_dob"].forEach((field) => {
      if (row[field] && !DATE_REGEX.test(row[field])) {
        findings.push({
          type: "format",
          severity: "low",
          field,
          row: i + 2,
          value: row[field],
          message: `Date format invalid in "${field}"`,
        });
      }
    });

    // Future date of birth
    if (row.client_dob && new Date(row.client_dob) > today) {
      findings.push({
        type: "format",
        severity: "high",
        field: "client_dob",
        row: i + 2,
        value: row.client_dob,
        message: "Date of birth is in the future",
      });
    }

    // Maturity before issue
    if (row.maturity_date && row.issue_date && new Date(row.maturity_date) <= new Date(row.issue_date)) {
      findings.push({
        type: "business_rule",
        severity: "high",
        field: "maturity_date",
        row: i + 2,
        value: row.maturity_date,
        message: "Maturity date is before or equal to issue date",
      });
    }
  });

  // Business rules
  data.forEach((row, i) => {
    BUSINESS_RULES.forEach((rule) => {
      const val = row[rule.field];
      if (val !== "" && val !== undefined && !rule.check(val)) {
        findings.push({
          type: "business_rule",
          severity: rule.severity,
          field: rule.field,
          row: i + 2,
          value: val,
          message: rule.message,
        });
      }
    });
  });

  return findings;
}