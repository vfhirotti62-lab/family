"use client";

import { useState } from "react";
import { ThumbsUp, Plus, MessageSquare, Flame, X, Gift } from "lucide-react";

type RequestItem = {
  id: number;
  title: string;
  description: string;
  votes: number;
  status: "考え中" | "開発中" | "完了";
  voted: boolean;
  adopted?: boolean;
};

export default function RequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([
    {
      id: 1,
      title: "レシートを撮影して自動で家計簿をつける機能",
      description: "買い物のあと、レシートをパシャっと撮るだけで食費や日用品に自動分類してほしいです。",
      votes: 124,
      status: "開発中",
      voted: true,
      adopted: true,
    },
    {
      id: 2,
      title: "買い物リストの家族共有",
      description: "献立機能で作った買い物リストを、夫のスマホからも見れるようにしてほしいです！",
      votes: 89,
      status: "考え中",
      voted: false,
    },
    {
      id: 3,
      title: "予防接種のスケジュール管理",
      description: "母子手帳の写真を撮ったら、次いつ何の注射があるか教えてほしい。",
      votes: 45,
      status: "考え中",
      voted: false,
    }
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleVote = (id: number) => {
    setRequests(requests.map(req => {
      if (req.id === id) {
        return {
          ...req,
          votes: req.voted ? req.votes - 1 : req.votes + 1,
          voted: !req.voted
        };
      }
      return req;
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newReq: RequestItem = {
      id: Date.now(),
      title: newTitle,
      description: newDesc,
      votes: 1,
      status: "考え中",
      voted: true,
    };

    setRequests([newReq, ...requests]);
    setNewTitle("");
    setNewDesc("");
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl font-bold text-text-main flex items-center gap-2">
            <MessageSquare className="text-primary" /> リクエスト
          </h2>
          <p className="text-sm text-text-light mt-1">
            欲しい機能をリクエストしたり、他の人のアイデアに投票しましょう。
          </p>
        </div>
      </div>

      {/* Hero Widget */}
      <div className="bg-gradient-to-r from-orange-100 to-primary-dark/20 p-5 rounded-2xl border border-orange-200 flex flex-col items-center justify-center text-center space-y-3">
        <div className="bg-white p-3 rounded-full shadow-sm text-primary">
          <Flame size={24} />
        </div>
        <div>
          <h3 className="font-bold text-orange-900 text-sm">みんなでアプリを育てよう</h3>
          <p className="text-xs text-orange-800 mt-1 leading-relaxed">
            FamilyFlowはユーザーの皆さまの声で進化します。<br/>
            機能が採用された方には、プレミアム利用枠をプレゼント！🎁
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1 hover:bg-primary-dark transition-colors shadow-sm mt-2"
        >
          <Plus size={16} /> 新しい機能をお願いする
        </button>
      </div>

      {/* List */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-text-main">人気のアイデア</h3>
        
        {requests.map((req) => (
          <div key={req.id} className={`bg-white rounded-2xl p-4 shadow-sm border flex gap-4 ${req.adopted ? 'border-primary/50 bg-orange-50/30' : 'border-gray-100'}`}>
            {/* Vote Column */}
            <div className="flex flex-col items-center justify-start pt-1">
              <button 
                onClick={() => handleVote(req.id)}
                className={`p-2 rounded-xl flex flex-col items-center transition-colors ${
                  req.voted ? "bg-orange-100 text-primary" : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                }`}
              >
                <ThumbsUp size={20} className={req.voted ? "fill-primary" : ""} />
              </button>
              <span className={`text-sm font-bold mt-1 ${req.voted ? "text-primary" : "text-text-main"}`}>
                {req.votes}
              </span>
            </div>

            {/* Content Column */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-1">
                <h4 className="font-bold text-sm text-text-main leading-tight pr-2">{req.title}</h4>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                    req.status === "開発中" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"
                  }`}>
                    {req.status}
                  </span>
                </div>
              </div>
              <p className="text-xs text-text-light leading-relaxed mb-2">
                {req.description}
              </p>
              
              {req.adopted && (
                <div className="inline-flex items-center gap-1 text-[10px] font-bold text-primary bg-orange-100 px-2 py-1 rounded">
                  <Gift size={12} /> 採用特典（1ヶ月Premium無料）獲得！
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg text-text-main">新機能リクエスト</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-light">どんな機能が欲しいですか？</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例：買い物リストの共有機能"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-light">なぜその機能が必要ですか？（詳細）</label>
                <textarea
                  required
                  rows={4}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="例：夫に仕事帰りに買い物を頼むときに、LINEで送るのが面倒なので…"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors mt-2"
              >
                リクエストを送信する
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
