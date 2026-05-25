import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini API
// Use NEXT_PUBLIC_GEMINI_API_KEY for now if it's passed from client or server side
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { base64Data, mimeType, apiKey } = await req.json();

    // Fallback to client-provided API key if server doesn't have it
    const clientGenAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || apiKey);
    
    if (!process.env.GEMINI_API_KEY && !apiKey) {
      return NextResponse.json({ error: "APIキーが設定されていません。" }, { status: 400 });
    }

    const model = clientGenAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const now = new Date();
    const currentDateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

    const promptText = `
以下の画像は学校や保育園などのスケジュールや行事のお知らせです。
画像から情報を抽出し、**必ず以下の形式のJSON配列（リスト）**で結果を返してください。複数の予定がある場合は配列内に複数含めてください。余計なマークダウンやテキストは一切不要です（純粋なJSON配列テキストのみ出力）。

[
  {
    "title": "行事の名前（運動会や保護者会など）",
    "start_time": "開始日時（YYYY-MM-DDTHH:MM）",
    "end_time": "終了日時（YYYY-MM-DDTHH:MM）",
    "location": "開催場所",
    "description": "持ち物や重要事項など詳細な内容（改行あり）"
  }
]

・本日は${currentDateStr}です。
・年が書かれていない場合は、その月日が未来になる最も近い年を使ってください。例えば本日が2026年3月で、画像に2月の予定があれば2027年2月としてください。
・時間が不明な場合は開始時刻を08:00としてください。
・終了時刻が不明な場合は、開始時刻の1〜2時間後に設定するか、日付のみしかわからない場合は当日の17:00としてください。
`;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: promptText },
            {
              inlineData: {
                data: base64Data,
                mimeType: mimeType,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        topK: 32,
        topP: 1,
      },
    });

    let textResponse = result.response.text();
    textResponse = textResponse.replace(/```json/gi, "").replace(/```/g, "").trim();

    try {
      let resultJSON = JSON.parse(textResponse);
      if (!Array.isArray(resultJSON)) {
        resultJSON = [resultJSON];
      }
      return NextResponse.json({ events: resultJSON });
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, textResponse);
      return NextResponse.json({ error: "結果の解析に失敗しました。" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: error.message || "サーバーエラーが発生しました。" }, { status: 500 });
  }
}
