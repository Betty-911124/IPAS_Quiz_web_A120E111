# PRD.md - iPAS 線上刷題系統產品需求規格書


## 1. 產品概述
- **產品名稱**：iPAS 線上刷題系統（IPAS_Quiz_web）
- **目標用戶**：準備「經濟部產業人才能力鑑定（iPAS）」的考生（如 AI 應用規劃師、資訊安全工程師、淨零碳規劃管理師等）。
- **核心價值**：提供貼近真實機考體驗的線上刷題環境，支援即時閱卷、詳解檢視與自動錯題收錄，提升備考效率。

---

## 2. 資料庫 Schema 設計（Prisma / SQLite）

系統核心包含 5 張資料表，請依據以下實體與欄位關聯實作：

### 2.1 `Subject`（鑑定考科）
| 欄位名稱 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | String (UUID/CUID) | 主鍵 |
| `code` | String (Unique) | 考科代碼（如 `AI-BASIC`, `SEC-INT`） |
| `name` | String | 考科名稱（如「AI應用規劃師-初級」） |
| `description` | String? | 考科簡介 |
| `createdAt` | DateTime | 建立時間 |

### 2.2 `Exam`（試卷 / 練習模組）
| 欄位名稱 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | String (UUID/CUID) | 主鍵 |
| `subjectId` | String (FK) | 關聯 `Subject.id` |
| `title` | String | 試卷名稱（如「113年第一次模擬試題 - 人工智慧基礎概論」） |
| `year` | Int? | 年份（選填，模擬題可為 null） |
| `durationMin` | Int | 建議作答時間（分鐘，預設 60） |
| `passingScore` | Int | 及格分數（預設 70） |
| `createdAt` | DateTime | 建立時間 |

### 2.3 `Question`（題庫）
| 欄位名稱 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | String (UUID/CUID) | 主鍵 |
| `examId` | String (FK) | 關聯 `Exam.id` |
| `orderIndex` | Int | 題號順序（1, 2, 3...） |
| `content` | String | 題幹內容（支援純文字與程式碼區塊） |
| `optionA` | String | 選項 A |
| `optionB` | String | 選項 B |
| `optionC` | String | 選項 C |
| `optionD` | String | 選項 D |
| `correctOption` | String | 正確答案（限 `"A"` / `"B"` / `"C"` / `"D"`） |
| `explanation` | String | 題目詳解與考點說明 |
| `categoryTag` | String? | 知識點標籤（如「機器學習演算法」、「資安法規」） |

### 2.4 `Attempt`（作答紀錄）
| 欄位名稱 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | String (UUID/CUID) | 主鍵 |
| `examId` | String (FK) | 關聯 `Exam.id` |
| `status` | String | 狀態：`IN_PROGRESS`（作答中） / `COMPLETED`（已交卷） |
| `score` | Float? | 總得分（0 ~ 100 分，交卷後計算） |
| `totalQuestions`| Int | 總題數 |
| `correctCount` | Int | 答對題數 |
| `startedAt` | DateTime | 開始作答時間 |
| `submittedAt` | DateTime? | 交卷時間 |

### 2.5 `AttemptAnswer`（單題作答明細）
| 欄位名稱 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | String (UUID/CUID) | 主鍵 |
| `attemptId` | String (FK) | 關聯 `Attempt.id` |
| `questionId` | String (FK) | 關聯 `Question.id` |
| `selectedOption` | String? | 考生選擇的選項（`"A"`~`"D"`，未作答為 `null`） |
| `isCorrect` | Boolean? | 是否答對（交卷時判定） |
| `isBookmarked` | Boolean | 是否加入錯題本/標記複習（預設 `false`；答錯時自動設為 `true`） |

---

## 3. 功能需求分級

### P0：MVP 核心功能（本次實作必備）

#### P0-1：考科與試卷瀏覽（首頁 `/`）
- **功能描述**：顯示所有 iPAS 鑑定考科（`Subject`）及其底下的練習試卷（`Exam`），包含題數、及格標準與建議時間。
- **互動行為**：點擊「開始測驗」按鈕後，呼叫 `POST /api/attempts` 建立一筆 `IN_PROGRESS` 的作答紀錄，並導向 `/quiz/[attemptId]`。

#### P0-2：線上作答介面（`/quiz/[attemptId]`）
- **功能描述**：
  - 顯示試卷標題、倒數計時器（依 `durationMin` 計算）、作答進度條（已答題數 / 總題數）。
  - 支援單題切換（上一題 / 下一題）與右側「題號導覽面板」（區分已作答、未作答、當前題目）。
  - 考生點選選項（A/B/C/D）時，即時呼叫 `PATCH /api/attempts/[attemptId]/answers` 儲存作答狀態（重新整理頁面不遺失進度）。
- **資料安全要求**：`GET /api/attempts/[attemptId]` 在狀態為 `IN_PROGRESS` 時，回傳的題目資料**不可包含** `correctOption` 與 `explanation`。

#### P0-3：自動閱卷與交卷計算（`POST /api/attempts/[attemptId]/submit`）
- **功能描述**：
  - 考生點擊「確認交卷」後，後端比對每題 `selectedOption` 與 `Question.correctOption`。
  - 計算得分公式：`score = Math.round((correctCount / totalQuestions) * 100 * 10) / 10`（取至小數點第一位）。
  - 凡是答錯（`isCorrect === false`）或未作答的題目，自動將該筆 `AttemptAnswer.isBookmarked` 設為 `true`。
  - 更新 `Attempt.status` 為 `COMPLETED` 並寫入 `submittedAt`。

#### P0-4：測驗成績單與逐題詳解（`/result/[attemptId]`）
- **功能描述**：
  - 顯示總分、是否及格標籤（`score >= passingScore` 顯示「通過」，否則顯示「未通過」）、答對題數與耗時。
  - 提供篩選器：「全部題目」、「僅看錯題」。
  - 逐題列出題幹、四個選項（清楚標示「你的答案」與「正確答案」）、以及完整 `explanation` 詳解。

#### P0-5：錯題本複習（`/mistakes`）
- **功能描述**：
  - 彙整所有 `AttemptAnswer.isBookmarked === true` 的歷史錯題（同一題若多次答錯，依 `questionId` 去重顯示最新狀態與錯誤次數）。
  - 提供「移除錯題（已學會）」按鈕（`PATCH /api/mistakes/[questionId]` 將 `isBookmarked` 設為 `false`）。

---

### P1：進階強化功能（本次暫不實作，保留擴充性）
- 題庫 JSON / CSV 批次匯入管理後台。
- 依知識點標籤（`categoryTag`）產生弱點雷達圖。
- 隨機抽題模擬考模式（跨試卷隨機組卷）。

---

## 4. 自動化測試驗收標準（Acceptance Criteria）

Codex 必須撰寫自動化測試並確保以下情境全數通過：
1. **資料庫與 Seed 驗證**：確認資料表關聯正確，且初始種子資料成功寫入至少 2 個考科、2 份試卷與 10 題完整題目。
2. **防作弊資料過濾測試**：測驗進行中（`IN_PROGRESS`）取得題目時，回傳物件中 `correctOption` 與 `explanation` 必須為 `undefined` 或未回傳。
3. **作答與交卷計分測試**：模擬完整作答流程（部分答對、部分答錯、部分未答），驗證 `POST /submit` 計算出的 `score`、`correctCount` 完全精確，且答錯題目自動標記 `isBookmarked = true`。
4. **錯題本去重與移除測試**：驗證 `/api/mistakes` 能正確列出已標記錯題，且執行移除後不再出現於錯題列表中。