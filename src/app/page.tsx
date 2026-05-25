"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Camera, Refrigerator, Bell, ArrowRight, Sparkles } from "lucide-react";

type Event = {
  id: string;
  title: string;
  start_time: string;
};

export default function DashboardPage() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem("gyouji-events") || "[]");
    
    // 今日の予定をフィルター
    const todayStr = new Date().toISOString().split("T")[0];
    const todaysEvents = savedEvents.filter((ev: Event) => ev.start_time?.startsWith(todayStr));
    
    setEvents(todaysEvents);
  }, []);

  return (
    <div className="space-y-8 animate-slide-up pb-10">
      {/* Greeting & Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-text-main">こんにちは！</h2>
          <p className="text-primary text-sm mt-1 font-medium">今日も、家庭の面倒を少し減らしましょう。</p>
        </div>
        <button className="relative p-2 bg-white rounded-full shadow-sm border border-gray-100 text-text-light hover:text-primary transition-colors">
          <Bell size={24} />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>

      {/* Today's Schedule Widget */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary to-primary-dark px-4 py-3 flex justify-between items-center">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <Calendar size={16} /> 今日の予定
          </h3>
          <Link href="/calendar" className="text-white/80 hover:text-white text-xs flex items-center gap-1">
            すべて見る <ArrowRight size={14} />
          </Link>
        </div>
        <div className="p-4">
          {events.length > 0 ? (
            <ul className="space-y-3">
              {events.map((ev, idx) => {
                const timeStr = ev.start_time.includes("T") ? ev.start_time.split("T")[1].substring(0, 5) : "終日";
                return (
                  <li key={idx} className="flex items-start gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                    <div className="text-primary font-bold text-sm min-w-[40px] pt-0.5">{timeStr}</div>
                    <div className="text-text-main text-sm">{ev.title}</div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center py-4 text-text-light text-sm">
              今日の予定はありません。ゆっくりお過ごしください☕️
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-bold text-lg text-text-main mb-4 flex items-center gap-2">
          <Sparkles className="text-yellow-500" size={20} /> クイックアクセス
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Link href="/print" className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100 flex flex-col items-center justify-center gap-2 hover:bg-orange-50 transition-colors group">
            <div className="bg-orange-100 p-3 rounded-full text-primary group-hover:scale-110 transition-transform">
              <Camera size={24} />
            </div>
            <span className="text-sm font-bold text-text-main">プリント解析</span>
          </Link>

          <Link href="/fridge" className="bg-white p-4 rounded-2xl shadow-sm border border-secondary flex flex-col items-center justify-center gap-2 hover:bg-green-50 transition-colors group">
            <div className="bg-green-100 p-3 rounded-full text-emerald-500 group-hover:scale-110 transition-transform">
              <Refrigerator size={24} />
            </div>
            <span className="text-sm font-bold text-text-main">献立提案</span>
          </Link>
        </div>
      </div>

      {/* Tips / Updates Widget */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-100">
        <h4 className="font-bold text-blue-800 text-sm mb-2">💡 FamilyFlowからのお知らせ</h4>
        <p className="text-xs text-blue-700 leading-relaxed">
          「リクエスト」タブから、次に欲しい機能を投票できるようになりました！あなたのアイデアが次の機能になるかも？
        </p>
      </div>
    </div>
  );
}
