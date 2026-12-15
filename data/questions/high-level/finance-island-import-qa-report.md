# FINANCE ISLAND｜第一批官方高業題庫匯入檢查報告

## 來源檔案
- `115-02_high-level_questions.pdf`
- `115-02_high-level_answers.pdf`
- `115-03_high-level_questions.pdf`
- `115-03_high-level_answers.pdf`

## 擷取結果
| 考期 | 投資學 | 財務分析 | 證券交易相關法規與實務 | 小計 |
|---|---:|---:|---:|---:|
| 115 年第 2 次 | 50 | 50 | 50 | 150 |
| 115 年第 3 次 | 50 | 50 | 50 | 150 |
| **合計** | **100** | **100** | **100** | **300** |

每個科目的題號均為 1–50，官方答案表亦各有 50 個答案，題號已完成程式化對應。

## 匯入檔案
- `finance-island-high-level-questions-115-batch1.json`：300 筆題目與官方答案。
- `finance-island-high-level-occurrences-115-batch1.json`：300 筆考期出現紀錄。

## 品質狀態與注意事項
1. 題目與選項由 PDF 文字層擷取，仍需人工抽查題幹、數字、公式、選項及特殊符號。
2. 答案依同一考期、同一科目的官方解答 PDF，按原始題號配對；答案來源有檔案支持。
3. 因尚未逐題人工校對，題目 `verification_status` 暫設為 `needs_review`，不得當作已完成最終驗證。
4. 章節與題型暫設為 `unclassified`，避免在尚未分類前猜測。
5. 目前資料集只有 115 年第 2 次與第 3 次兩期，不代表已完成目標五期。
6. 匯入前請確認官方試題及解答的重製、儲存、公開展示及散布權限。公開下載不等於可任意再散布。

## Schema 待調整
目前 `docs/QUESTION_SCHEMA.json` 的 `question_type` enum 尚未包含 `unclassified`。請在正式匯入前加入 `unclassified`，並確認 `chapter_id` 允許 `unclassified`。完成章節分類後再更新相應欄位。
