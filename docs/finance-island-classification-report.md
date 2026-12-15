# FINANCE ISLAND｜第一批題庫分類報告

## 範圍
- 來源：使用者提供的 115 年第 2 次及第 3 次高業官方試題與答案。
- 題目筆數：300（兩期 × 三科 × 每科 50 題）。
- 本次工作：依題目文字提出章節與題型分類建議。

## 重要限制
- 下列章節為 FINANCE ISLAND 內部教學分類，不是官方公布的章節分類。
- 分類由 AI 依題幹與選項文字提出，狀態均為 `ai_suggested`，尚未人工確認。
- 本次沒有重新核對每題答案，因此 `verification_status` 維持 `needs_review`。
- 若題幹同時涉及多個主題，採用一個主要章節；後續可再增加多重標籤。

## Schema 驗證
PASS: all 300 records validate against Schema v3

## 各科分類數量

### investment
- `asset_allocation_strategy`：3 題
- `bonds`：12 題
- `capm_apt`：10 題
- `derivatives`：8 題
- `investment_basics`：24 題
- `portfolio_theory`：3 題
- `risk_return`：11 題
- `stocks_valuation`：16 題
- `technical_analysis`：13 題
題型：application 31 題, calculation 21 題, concept 29 題, interpretation 6 題, scenario 13 題

### financial_analysis
- `balance_sheet`：7 題
- `cash_flow_statement`：8 題
- `efficiency_analysis`：1 題
- `financial_ratio_analysis`：10 題
- `financial_statements_accounting`：55 題
- `forecasting_valuation`：7 題
- `income_statement`：7 題
- `profitability_analysis`：5 題
題型：application 27 題, calculation 34 題, concept 5 題, interpretation 11 題, scenario 23 題

### securities_law
- `issuance_listing`：20 題
- `market_practice`：7 題
- `securities_firm_business_management`：30 題
- `securities_law_basics`：17 題
- `securities_regulations`：18 題
- `trading_market_system`：8 題
題型：calculation 4 題, law_memory 96 題

## 匯入建議
1. 先將分類版 JSON 與 Schema v3 一起保存。
2. 網站顯示分類時標示「AI 建議」，不要標示為已確認。
3. 後續逐科人工覆核分類與答案，再將 `classification_status` 改為 `human_reviewed`。
4. 只有答案經官方答案表核對後，才可將 `verification_status` 改為 `verified`。
