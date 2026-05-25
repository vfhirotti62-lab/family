"use client";

import { useState, useEffect } from "react";
import { Key, Mail, Crown, Save, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [gcalGuests, setGcalGuests] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setApiKey(localStorage.getItem("gemini-api-key") || "");
    setGcalGuests(localStorage.getItem("gcal-guests") || "");
  }, []);

  const handleSave = () => {
    localStorage.setItem("gemini-api-key", apiKey.trim());
    localStorage.setItem("gcal-guests", gcalGuests.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <h2 className="text-xl font-bold text-text-main">設定</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
        <h3 className="font-bold text-lg border-b border-gray-100 pb-2">基本設定</h3>
        
        <div className="space-y-2">
          <label className="text-sm font-bold text-text-light flex items-center gap-2">
            <Key size={16} /> Gemini API キー
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="AI Studioから取得したキーを入力"
          />
          <p className="text-[10px] text-text-light">
            ※画像解析のため、Google AI Studioで取得したAPIキーが必要です。キーはお使いのブラウザ内のみに保存されます。
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-light flex items-center gap-2">
            <Mail size={16} /> Googleカレンダー共有先
          </label>
          <input
            type="email"
            value={gcalGuests}
            onChange={(e) => setGcalGuests(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder="partner@gmail.com (カンマ区切りで複数可)"
          />
          <p className="text-[10px] text-text-light">
            ※カレンダー追加時に、自動的にこのアドレスをゲストとして招待します。
          </p>
        </div>

        <button
          onClick={handleSave}
          className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors"
        >
          {saved ? <CheckCircle2 size={18} /> : <Save size={18} />}
          {saved ? "保存しました" : "設定を保存"}
        </button>
      </div>

      {/* プレミアムプラン モックアップ */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl shadow-sm border border-orange-200 p-5 mt-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-yellow-400 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm">
          先行登録受付中
        </div>
        <div className="flex items-center gap-2 text-primary-dark font-bold text-lg mb-2">
          <Crown className="text-yellow-500 fill-yellow-500" />
          FamilyFlow Premium
        </div>
        <p className="text-sm text-orange-800 leading-relaxed mb-4 font-medium">
          アプリをもっと便利にする機能がまもなく登場します。今なら先行登録で初月無料！
        </p>
        
        <div className="bg-white/60 rounded-xl p-3 mb-4 space-y-2">
          <p className="text-xs font-bold text-orange-900 border-b border-orange-200 pb-1 mb-2">Premium限定特典</p>
          <ul className="text-xs text-orange-800 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>買い物リストの自動生成と<strong>家族リアルタイム共有</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>レシート撮影での<strong>家計簿自動入力・分析</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary mt-0.5">✓</span>
              <span>過去の献立からの学習と<strong>パーソナライズ提案</strong></span>
            </li>
          </ul>
        </div>
        
        <button className="w-full bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold py-3 rounded-xl shadow-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
          先行登録する（無料）
        </button>
      </div>
    </div>
  );
}
