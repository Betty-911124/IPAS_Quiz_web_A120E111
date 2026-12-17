# iPAS 線上刷題系統

本機單人練習使用，所有瀏覽器共用作答紀錄與錯題本。內附兩份自編模擬卷。

使用 Node.js 20.19+ 與 npm，在根目錄執行

```sh
npm ci
npm run setup
npm run dev
```

開啟 http://localhost:3000 。setup 同步 prisma/dev.db 並執行 prisma/seed.ts，已存在的同名試卷會保留。計時器依開始時間倒數，建議時間結束後仍可交卷。作答網址使用作答紀錄 ID。

## 驗證

```sh
npm test
npm run check
npm run build
npm run e2e
```

最後一項使用 Playwright 和本機 Chrome 驗證正式建置，需空出 32917 連接埠。可設定 BROWSER_CHANNEL=msedge 改用 Edge。

API 測試在暫存目錄建立獨立 SQLite 資料庫，執行兩次 seed，直接呼叫 Route Handlers，結束後清除暫存資料。
