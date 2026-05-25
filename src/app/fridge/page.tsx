"use client";

import { useState, useRef } from "react";
import { Camera, Image as ImageIcon, Loader2, Utensils, Clock, ShoppingCart, RefreshCw } from "lucide-react";

type MealSuggestion = {
  title: string;
  ingredients: string[];
  prep_time: string;
  missing_ingredients: string[];
  description: string;
};

type SuggestionResult = {
  ingredients: string[];
  meals: MealSuggestion[];
};

export default function FridgePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setError(null);
    setResult(null);

    // Show Preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Process Image
    await processImage(file);
  };

  const handleResuggest = async () => {
    if (!selectedFile) return;
    setResult(null);
    setError(null);
    await processImage(selectedFile);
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

      const res = await fetch("/api/suggest-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Data, mimeType: "image/jpeg", apiKey }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "エラーが発生しました");

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl font-bold text-text-main flex items-center gap-2">
            <Utensils className="text-primary" /> 冷蔵庫から献立
          </h2>
          <p className="text-sm text-text-light mt-1">
            食材の写真を撮るだけで、今日のご飯を提案します。
          </p>
        </div>
      </div>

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
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 relative">
          <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
          {!isLoading && (
            <div className="absolute top-4 right-4">
              <button
                onClick={() => {
                  setImagePreview(null);
                  setSelectedFile(null);
                  setResult(null);
                  setError(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="bg-black/50 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-black/70 transition-colors"
              >
                撮り直す
              </button>
            </div>
          )}
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <Loader2 size={40} className="text-primary animate-spin" />
          <p className="text-text-main font-medium">AIが献立を考えています...</p>
          <p className="text-xs text-text-light">冷蔵庫の中身を確認中</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-slide-up">
          {/* 食材リスト */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-text-light mb-3 flex items-center gap-1">
              認識した食材
            </h3>
            <div className="flex flex-wrap gap-2">
              {result.ingredients.map((ing, idx) => (
                <span key={idx} className="bg-orange-50 text-orange-800 px-3 py-1 rounded-full text-sm font-medium border border-orange-100">
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* 献立提案 */}
          <div>
            <div className="flex items-center justify-between mb-4 border-b-2 border-primary pb-1">
              <h3 className="font-bold text-lg">今日の献立案</h3>
              <button 
                onClick={handleResuggest}
                className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark transition-colors font-bold bg-orange-50 px-3 py-1 rounded-full"
              >
                <RefreshCw size={14} /> 別の提案を見る
              </button>
            </div>

            <div className="space-y-4">
              {result.meals.map((meal, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="bg-primary/10 px-4 py-3 border-b border-primary/20">
                    <h4 className="font-bold text-primary-dark text-lg">{meal.title}</h4>
                  </div>
                  <div className="p-4 space-y-3">
                    {/* 使用する食材 */}
                    {meal.ingredients && meal.ingredients.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {meal.ingredients.map((ing, iIdx) => (
                          <span key={iIdx} className="text-xs font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px]">
                            {ing}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    <p className="text-sm text-text-main leading-relaxed">
                      {meal.description}
                    </p>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-xs font-medium text-text-light bg-gray-50 p-2 rounded-lg">
                        <div className="flex items-center gap-1">
                          <Clock size={14} className="text-secondary" />
                          約{meal.prep_time}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium p-2 rounded-lg bg-orange-50/50">
                        {meal.missing_ingredients.length > 0 ? (
                          <div className="flex items-center gap-1 text-orange-600">
                            <ShoppingCart size={14} />
                            買い足し: {meal.missing_ingredients.join("・")}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-emerald-600">
                            <ShoppingCart size={14} />
                            買い足しなし！
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
