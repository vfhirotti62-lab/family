"use client";

import Link from "next/link";
import { Camera, Refrigerator, Calendar, FileText, ShoppingCart, BookHeart, Baby, Pill, Crown } from "lucide-react";

export default function ToolsPage() {
  const toolCategories = [
    {
      title: "学校・保育園",
      items: [
        { name: "プリント解析", desc: "画像から行事予定を自動抽出してカレンダーに登録します。", href: "/print", icon: Camera, color: "text-orange-500", bg: "bg-orange-100", active: true },
        { name: "カレンダー", desc: "登録された家族の予定や行事を一覧で確認できます。", href: "/calendar", icon: Calendar, color: "text-blue-500", bg: "bg-blue-100", active: true },
        { name: "持ち物チェッカー", desc: "翌日の準備物をAIがリストアップして忘れ物を防ぎます。", href: "#", icon: Baby, color: "text-gray-400", bg: "bg-gray-100", active: false },
      ]
    },
    {
      title: "家事・料理",
      items: [
        { name: "献立提案", desc: "冷蔵庫の写真を撮るだけで、今日作れる献立を3つ提案します。", href: "/fridge", icon: Refrigerator, color: "text-emerald-500", bg: "bg-emerald-100", active: true },
        { name: "買い物リスト", desc: "献立の「足りない食材」を家族で共有できるリストにします。", href: "#", icon: ShoppingCart, color: "text-gray-400", bg: "bg-gray-100", active: false, premium: true },
        { name: "お気に入りレシピ", desc: "おいしかった献立を保存して、AIが好みを学習します。", href: "#", icon: BookHeart, color: "text-gray-400", bg: "bg-gray-100", active: false, premium: true },
      ]
    },
    {
      title: "管理・その他",
      items: [
        { name: "レシート家計簿", desc: "レシートを撮影するだけで自動で食費や日用品に分類します。", href: "#", icon: FileText, color: "text-gray-400", bg: "bg-gray-100", active: false, premium: true },
        { name: "おくすり手帳", desc: "母子手帳や薬袋を撮影し、予防接種や服薬履歴を管理します。", href: "#", icon: Pill, color: "text-gray-400", bg: "bg-gray-100", active: false },
      ]
    }
  ];

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div>
        <h2 className="text-xl font-bold text-text-main">ツール一覧</h2>
        <p className="text-sm text-text-light mt-1">日常の面倒をAIがサポートします。</p>
      </div>

      <div className="space-y-8">
        {toolCategories.map((category, idx) => (
          <div key={idx}>
            <h3 className="font-bold text-sm text-text-light mb-3">{category.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {category.items.map((tool, toolIdx) => (
                <Link
                  key={toolIdx}
                  href={tool.href}
                  className={`relative flex items-center p-4 rounded-2xl border ${
                    tool.active 
                      ? "bg-white border-gray-100 shadow-sm hover:border-primary/50 transition-colors" 
                      : "bg-gray-50 border-transparent opacity-70 cursor-not-allowed"
                  }`}
                  onClick={(e) => {
                    if (!tool.active) e.preventDefault();
                  }}
                >
                  <div className={`w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center mr-4 ${tool.bg} ${tool.color}`}>
                    <tool.icon size={24} />
                  </div>
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-text-main text-sm">
                        {tool.name}
                      </span>
                      {!tool.active && (
                        <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-medium">近日公開</span>
                      )}
                      {tool.premium && (
                        <span className="text-[10px] bg-gradient-to-r from-yellow-400 to-yellow-500 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shadow-sm">
                          <Crown size={10} /> Premium
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-light leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
