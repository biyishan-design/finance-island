# FINANCE ISLAND｜115 年第 2、3 次高業題庫整體 QA 報告

## 檢查範圍
- 題庫檔案：`finance-island-high-level-questions-115-batch1-final-v3.json`
- Schema：`finance-island-QUESTION_SCHEMA-v3.json`
- 考試出現紀錄：`finance-island-high-level-occurrences-115-batch1.json`
- 考期：115 年第 2 次、115 年第 3 次
- 科目：投資學、財務分析、證券交易相關法規與實務

## 檢查結果

| 檢查項目 | 結果 |
|---|---:|
| 題庫總題數 | 300 |
| 投資學 | 100 |
| 財務分析 | 100 |
| 證券交易相關法規與實務 | 100 |
| 每科每考期題數 | 50 |
| 重複 question_id | 0 |
| 題目文字空白 | 0 |
| 選項不完整或空白 | 0 |
| 缺少／無效正確答案 | 0 |
| 題目來源欄位缺漏 | 0 |
| Schema v3 驗證錯誤 | 0 |
| 不符合題號 ID 格式 | 0 |

## 考試出現紀錄（occurrence）檢查

| 檢查項目 | 結果 |
|---|---:|
| occurrence 總筆數 | 300 |
| 重複 occurrence_id | 0 |
| 找不到對應 question_id | 0 |
| 重複連結同一 question_id | 0 |
| 各考期／科目題號缺漏 | 0 |
| answer_key_status = verified | 300 |

每科每個考期均有第 1 至第 50 題，且各 occurrence 均能連結至題庫中的唯一 question_id。

## 分類狀態與限制
- 300 題均保留 `verification_status: needs_review`。
- 300 題均保留 `classification_status: ai_suggested`。
- occurrence 的 `answer_key_status: verified` 僅代表答案鍵核對狀態，不等同於題幹、選項逐字人工校對或分類人工確認。
- 本次 QA 是結構、關聯與欄位檢查；不代表已完成全部法律內容現行性審查、計算題重新演算或逐字人工校對。
- 章節代碼為平台內部教學分類，並非官方考科章節。

## 結論
目前 300 題題庫與 300 筆考試出現紀錄在數量、題號連續性、ID 關聯、必要欄位與 Schema v3 結構方面通過本次自動化 QA。正式上線前仍應安排人工抽查及法規版本審查。
