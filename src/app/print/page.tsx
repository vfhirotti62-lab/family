"use client";

import { useState, useRef } from "react";
import { Camera, Image as ImageIcon, Loader2, CalendarPlus, CheckCircle, MapPin, AlignLeft, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

type EventData = {
  id?: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  description: string;
};

export default function PrintPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [events, setEvents] = useState<EventData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setEvents([]);

    // Show Preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Process Image
    await processImage(file);
  };

  const resizeImageAndGetBase64 = (file: File, maxDimension: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round(height * (maxDimension / width));
              width = maxDimension;
            } else {
              width = Math.round(width * (maxDimension / height));
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = () => reject(new Error("画像の読み込みに失敗しました"));
        img.src = event.target?.result as string;
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const processImage = async (file: File) => {
    setIsLoading(true);
    try {
      let apiKey = localStorage.getItem("gemini-api-key") || "";
      if (!apiKey) {
        apiKey = prompt("Google Gemini APIキーを入力してください。\n（設定画面からも登録可能です）") || "";
        if (apiKey) localStorage.setItem("gemini-api-key", apiKey);
      }

      const base64Image = await resizeImageAndGetBase64(file, 1600);
      const base64Data = base64Image.split(",")[1];

      const res = await fetch("/api/analyze-print", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Data, mimeType: "image/jpeg", apiKey }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "エラーが発生しました");

      // Adjust past dates
      const adjustedEvents = data.events.map((ev: any) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        const bumpDateString = (dtStr: string) => {
          if (!dtStr) return dtStr;
          const parts = dtStr.split("T");
          const dateParts = parts[0].split("-");
          if (dateParts.length < 3) return dtStr;

          let y = parseInt(dateParts[0]);
          const m = parseInt(dateParts[1]) - 1;
          const d = parseInt(dateParts[2]);

          while (new Date(y, m, d) < today) {
            y += 1;
          }
          dateParts[0] = String(y);
          return dateParts.join("-") + (parts[1] ? "T" + parts[1] : "");
        };

        return {
          ...ev,
          start_time: bumpDateString(ev.start_time),
          end_time: bumpDateString(ev.end_time),
        };
      });

      setEvents(adjustedEvents);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEventChange = (index: number, field: keyof EventData, value: string) => {
    const newEvents = [...events];
    newEvents[index] = { ...newEvents[index], [field]: value };
    setEvents(newEvents);
  };

  const saveEvent = (index: number) => {
    const ev = events[index];
    if (!ev.title || !ev.start_time) {
      alert("タイトルと開始日時は必須です。");
      return;
    }

    const newEvent = { ...ev, id: Date.now().toString() };
    const saved = JSON.parse(localStorage.getItem("gyouji-events") || "[]");
    saved.push(newEvent);
    localStorage.setItem("gyouji-events", JSON.stringify(saved));
    
    alert("カレンダーに保存しました！");
    router.push("/");
  };

  const openGoogleCalendar = (ev: EventData) => {
    const toGCalDateFormat = (dtStr: string) => {
      if (!dtStr) return "";
      return dtStr.replace(/[-:]/g, "").replace(/T/, "T") + "00";
    };

    const startDt = toGCalDateFormat(ev.start_time);
    let endDt = toGCalDateFormat(ev.end_time);

    if (!endDt && ev.start_time) {
      const startDate = new Date(ev.start_time);
      startDate.setHours(startDate.getHours() + 1);
      const pad = (n: number) => String(n).padStart(2, "0");
      endDt = `${startDate.getFullYear()}${pad(startDate.getMonth() + 1)}${pad(startDate.getDate())}T${pad(startDate.getHours())}${pad(startDate.getMinutes())}00`;
    }

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: ev.title || "",
      dates: `${startDt}/${endDt}`,
      location: ev.location || "",
      details: ev.description || "",
    });

    const guests = localStorage.getItem("gcal-guests");
    if (guests) params.set("add", guests);

    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, "_blank");
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <h2 className="text-xl font-bold text-text-main">プリントを読み取る</h2>
      <p className="text-sm text-text-light">
        学校や保育園のプリントを撮影すると、AIが予定を自動で抽出します。
      </p>

      {!imagePreview && (
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-orange-100 hover:bg-orange-50 transition-colors text-primary"
          >
            <Camera size={40} className="mb-2" />
            <span className="font-medium text-sm text-text-main">カメラで撮る</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-secondary hover:bg-green-50 transition-colors text-emerald-500"
          >
            <ImageIcon size={40} className="mb-2" />
            <span className="font-medium text-sm text-text-main">写真を選ぶ</span>
          </button>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      )}

      {imagePreview && (
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
          <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
          <div className="mt-2 flex justify-end">
            <button
              onClick={() => {
                setImagePreview(null);
                setEvents([]);
                setError(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="text-xs text-text-light hover:text-text-main underline px-2 py-1"
            >
              撮り直す
            </button>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 size={40} className="text-primary animate-spin" />
          <p className="text-text-main font-medium">AIがプリントを読んでいます...</p>
          <p className="text-xs text-text-light">数秒お待ちください</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
          {error}
        </div>
      )}

      {events.length > 0 && (
        <div className="space-y-6">
          <h3 className="font-bold text-lg border-b-2 border-primary pb-1 inline-block">
            見つかった予定 ({events.length}件)
          </h3>
          {events.map((ev, idx) => (
            <div key={idx} className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 space-y-4 animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-text-light flex items-center gap-1">
                  タイトル
                </label>
                <input
                  type="text"
                  value={ev.title}
                  onChange={(e) => handleEventChange(idx, "title", e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light flex items-center gap-1">
                    <Clock size={14} /> 開始
                  </label>
                  <input
                    type="datetime-local"
                    value={ev.start_time}
                    onChange={(e) => handleEventChange(idx, "start_time", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light flex items-center gap-1">
                    <Clock size={14} /> 終了
                  </label>
                  <input
                    type="datetime-local"
                    value={ev.end_time}
                    onChange={(e) => handleEventChange(idx, "end_time", e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-text-light flex items-center gap-1">
                  <MapPin size={14} /> 場所
                </label>
                <input
                  type="text"
                  value={ev.location}
                  onChange={(e) => handleEventChange(idx, "location", e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="例: 体育館"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-text-light flex items-center gap-1">
                  <AlignLeft size={14} /> 詳細・持ち物
                </label>
                <textarea
                  value={ev.description}
                  onChange={(e) => handleEventChange(idx, "description", e.target.value)}
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="水筒、上履きなど"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => saveEvent(idx)}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors shadow-sm"
                >
                  <CheckCircle size={18} /> カレンダーに保存
                </button>
                <button
                  onClick={() => openGoogleCalendar(ev)}
                  className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-200 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <CalendarPlus size={18} className="text-blue-500" /> Googleカレンダー
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
