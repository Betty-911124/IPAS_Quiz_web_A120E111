# AGENTS.md - IPAS_Quiz_web 開發規範與執行準則
## 1. 專案願景與核心目標
本專案為「iPAS 經濟部產業人才能力鑑定線上刷題系統（IPAS_Quiz_web）」，提供考生進行歷屆試題與模擬題練習、即時批改、錯題本複習與弱點分析。
所有開發決策必須優先滿足 `docs/PRD.md` 中定義的 **P0（MVP 核心功能）**，並確保每一項功能皆具備可執行的自動化測試。

## 2. 推薦技術棧（Tech Stack）
為確保本機開發零外部依賴、啟動快速且易於執行自動化測試，請採用以下現代化全端架構：
- **Runtime / Package Manager**: Node.js (v20+) / npm
- **Full-Stack Framework**: Next.js 14+ (App Router, TypeScript)
- **Database & ORM**: SQLite (`dev.db`) + Prisma ORM（零外部 DB 安裝成本，方便本機與 CI 測試）
- **UI & Styling**: Tailwind CSS + Lucide React（簡潔、高可讀性的考試介面）
- **Testing Framework**:
  - 單元測試與 API 測試：`Vitest` + `Supertest`（或 Next.js Route Handler 測試）
  - 端對端測試（E2E）：`Playwright`（視環境支援度選配，優先確保 Vitest 100% 通過）

## 3. 標準專案目錄結構
請嚴格遵循以下目錄結構建立專案骨架：
```text
IPAS_Quiz_web/
├── AGENTS.md                 # 本規範文件
├── docs/
│   └── PRD.md                # 產品需求規格書
├── prisma/
│   ├── schema.prisma         # 資料庫 Schema 定義
│   └── seed.ts               # 初始種子資料（含 iPAS 範例考科與題庫）
├── src/
│   ├── app/                  # Next.js App Router 頁面與 API Routes
│   │   ├── api/              # RESTful API 端點
│   │   ├── quiz/[examId]/    # 測驗作答頁面
│   │   ├── result/[attemptId]/ # 測驗結果與詳解頁面
│   │   ├── mistakes/         # 錯題本頁面
│   │   └── page.tsx          # 首頁（考科與試卷列表）
│   ├── components/           # 可重用 UI 元件（題目卡、選項按鈕、計時器等）
│   ├── lib/                  # 共用工具（Prisma Client 單例、計分邏輯、資料驗證）
│   └── types/                # TypeScript 型別定義
├── tests/                    # 自動化測試目錄
│   ├── unit/                 # 核心邏輯單元測試（計分、錯題篩選）
│   └── api/                  # API 端點整合測試
├── package.json
└── tsconfig.json
```text
└── tsconfig.json
```