import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { base64Data, mimeType, apiKey } = await req.json();

    const clientGenAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || apiKey);
    
    if (!process.env.GEMINI_API_KEY && !apiKey) {
      return NextResponse.json({ error: "APIキーが設定されていません。" }, { status: 400 });
    }

    const model = clientGenAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const promptText = `
以下の画像は冷蔵庫の中身、または食材の写真です。
画像から認識できる食材をリストアップし、それらを使って今日作れる献立を3案提案してください。
**必ず以下の形式のJSON**で結果を返してください。余計なマークダウンやテキストは一切不要です（純粋なJSONテキストのみ出力）。

{
  "ingredients": ["人参", "豚肉", "玉ねぎ", "卵"],
  "meals": [
    {
      "title": "豚肉と玉ねぎの生姜焼き",
      "ingredients": ["豚肉", "玉ねぎ"],
      "prep_time": "15分",
      "missing_ingredients": ["生姜"],
      "description": "定番の生姜焼きです。ご飯が進む一品です。"
    },
    {
      "title": "人参と卵のしりしり",
      "ingredients": ["人参", "卵"],
      "prep_time": "10分",
      "missing_ingredients": [],
      "description": "副菜にぴったりな沖縄の家庭料理です。"
    },
    {
      "title": "豚汁",
      "ingredients": ["豚肉", "人参"],
      "prep_time": "20分",
      "missing_ingredients": ["味噌", "大根", "こんにゃく"],
      "description": "野菜たっぷりで栄養満点の汁物です。"
    }
  ]
}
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
        temperature: 0.2, // slightly more creative than print parsing
        topK: 32,
        topP: 1,
      },
    });

    let textResponse = result.response.text();
    textResponse = textResponse.replace(/```json/gi, "").replace(/```/g, "").trim();

    try {
      const resultJSON = JSON.parse(textResponse);
      return NextResponse.json(resultJSON);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, textResponse);
      return NextResponse.json({ error: "結果の解析に失敗しました。" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: error.message || "サーバーエラーが発生しました。" }, { status: 500 });
  }
}
