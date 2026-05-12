# dQube Data Quality Checker

An AI-powered financial data quality engine built with React and the Claude API.

## What it does
- Uploads loan portfolio CSV data
- Automatically checks for completeness issues, duplicates, format violations, and business rule breaches
- Calls the Claude API to generate a BCBS 239 compliance-style audit report with risk implications and remediation steps for each issue

## Tech stack
- React + Vite
- PapaParse for CSV parsing
- Anthropic Claude API for report generation

## Setup
1. Clone the repo
2. Run `npm install`
3. Create a `.env` file with `VITE_ANTHROPIC_API_KEY=your_key`
4. Run `npm run dev`
