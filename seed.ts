import { PrismaClient, Choice } from "@prisma/client";

const db = new PrismaClient({ datasourceUrl: process.env.QUIZ_TEST_URL });
async function paper(
  code: string,
  name: string,
  title: string,
  rows: [string, string, string, string, string, Choice, string][],
) {
  const subject = await db.subject.upsert({
    where: { code },
    create: { code, name },
    update: {},
  });
  const subjectId = subject.id;
  await db.exam.upsert({
    where: { subjectId_title: { subjectId, title } },
    update: {},
    create: {
      subjectId,
      title,
      durationMin: 10,
      questions: {
        create: rows.map(
          (
            [
              content,
              optionA,
              optionB,
              optionC,
              optionD,
              correctOption,
              explanation,
            ],
            i,
          ) => ({
            orderIndex: i + 1,
            content,
            optionA,
            optionB,
            optionC,
            optionD,
            correctOption,
            explanation,
          }),
        ),
      },
    },
  });
}
async function seed() {
  await paper("AI-BASIC", "AI 應用規劃師・初級", "人工智慧基礎概論｜模擬試題", [
    [
      "哪個任務屬於監督式分類？",
      "依標籤辨識垃圾郵件",
      "將顧客分群",
      "壓縮圖片",
      "降低資料維度",
      "A",
      "分類模型從標記過的郵件學習類別邊界。",
    ],
    [
      "訓練準確率高，測試準確率低，最可能是什麼？",
      "欠擬合",
      "過擬合",
      "資料不足以儲存",
      "特徵太少必然導致",
      "B",
      "模型記住訓練樣本的細節，對新樣本的泛化能力差。",
    ],
    [
      "下列哪項適合預測房屋成交金額？",
      "分群",
      "排序",
      "迴歸",
      "翻譯",
      "C",
      "成交金額是連續數值，適合以迴歸模型估計。",
    ],
    [
      "評估分類模型時，召回率的分母為何？",
      "全部預測正例",
      "全部預測負例",
      "全部樣本",
      "全部實際正例",
      "D",
      "召回率衡量實際正例中成功找出的比例。",
    ],
    [
      "哪一份資料適合用來調整超參數？",
      "最終測試集",
      "驗證集",
      "未收集的資料",
      "模型輸出日誌",
      "B",
      "利用驗證集比較設定，可保留測試集做最後評估。",
    ],
    [
      "K-means 的 K 表示什麼？",
      "群數",
      "樣本總數",
      "維度",
      "最大迭代次數",
      "A",
      "演算法反覆指派樣本並更新 K 個群中心。",
    ],
  ]);
  await paper("SEC-BASIC", "資訊安全工程師・初級", "資訊安全概論｜模擬試題", [
    [
      "避免未授權者閱讀資料，主要保障哪一項？",
      "可用性",
      "完整性",
      "機密性",
      "效能",
      "C",
      "機密性要求資料只能由獲授權的對象讀取。",
    ],
    [
      "驗證檔案是否遭修改，應比對哪種可信資訊？",
      "檔名",
      "路徑",
      "副檔名",
      "雜湊值",
      "D",
      "檔案內容改變時，安全雜湊值通常也會改變。",
    ],
    [
      "最小權限原則要求什麼？",
      "只授予工作所需權限",
      "共用管理帳號",
      "停用稽核",
      "永久授權所有人",
      "A",
      "限制權限範圍能減少誤操作或帳號遭濫用的影響。",
    ],
    [
      "哪項措施可直接驗證備份能否復原？",
      "增加硬碟",
      "定期還原演練",
      "更改檔名",
      "縮短密碼",
      "B",
      "還原演練能確認備份可讀且資料能重新投入使用。",
    ],
  ]);
}
seed().finally(() => db.$disconnect());
