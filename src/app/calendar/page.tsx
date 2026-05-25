"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Plus, Camera, Edit3, X, Save, CalendarPlus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Event = {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  description: string;
};

export default function CalendarPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  
  // UI States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Form States
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newStartTime, setNewStartTime] = useState("");
  const [newEndTime, setNewEndTime] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newDescription, setNewDescription] = useState("");

  useEffect(() => {
    const savedEvents = JSON.parse(localStorage.getItem("gyouji-events") || "[]");
    setEvents(savedEvents);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const weekDays = ["日", "月", "火", "水", "木", "金", "土"];

  const openGoogleCalendar = (ev: Event) => {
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

  const openCreateModal = () => {
    setEditingEventId(null);
    setNewTitle("");
    setNewDate(new Date().toISOString().split("T")[0]);
    setNewStartTime("");
    setNewEndTime("");
    setNewLocation("");
    setNewDescription("");
    setIsMenuOpen(false);
    setIsModalOpen(true);
  };

  const openEditModal = (ev: Event) => {
    setEditingEventId(ev.id);
    setNewTitle(ev.title);
    
    const datePart = ev.start_time.split("T")[0];
    setNewDate(datePart);

    const stPart = ev.start_time.includes("T") && !ev.start_time.endsWith("00:00") ? ev.start_time.split("T")[1].substring(0, 5) : "";
    setNewStartTime(stPart);

    const etPart = ev.end_time.includes("T") && !ev.end_time.endsWith("23:59") ? ev.end_time.split("T")[1].substring(0, 5) : "";
    setNewEndTime(etPart);

    setNewLocation(ev.location || "");
    setNewDescription(ev.description || "");
    setIsModalOpen(true);
  };

  const handleDeleteEvent = () => {
    if (!editingEventId) return;
    if (window.confirm("この予定を削除しますか？")) {
      const updatedEvents = events.filter(e => e.id !== editingEventId);
      setEvents(updatedEvents);
      localStorage.setItem("gyouji-events", JSON.stringify(updatedEvents));
      setIsModalOpen(false);
    }
  };

  const handleManualSubmitWithGCal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;

    const startDateTime = newStartTime ? `${newDate}T${newStartTime}` : `${newDate}T00:00`;
    const endDateTime = newEndTime ? `${newDate}T${newEndTime}` : `${newDate}T23:59`;

    const newEvent: Event = {
      id: editingEventId || Date.now().toString(),
      title: newTitle,
      start_time: startDateTime,
      end_time: endDateTime,
      location: newLocation,
      description: newDescription,
    };

    let updatedEvents;
    if (editingEventId) {
      updatedEvents = events.map(e => e.id === editingEventId ? newEvent : e);
    } else {
      updatedEvents = [...events, newEvent];
    }

    setEvents(updatedEvents);
    localStorage.setItem("gyouji-events", JSON.stringify(updatedEvents));

    openGoogleCalendar(newEvent);

    // Reset and close
    setIsModalOpen(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;

    const startDateTime = newStartTime ? `${newDate}T${newStartTime}` : `${newDate}T00:00`;
    const endDateTime = newEndTime ? `${newDate}T${newEndTime}` : `${newDate}T23:59`;

    const newEvent: Event = {
      id: editingEventId || Date.now().toString(),
      title: newTitle,
      start_time: startDateTime,
      end_time: endDateTime,
      location: newLocation,
      description: newDescription,
    };

    let updatedEvents;
    if (editingEventId) {
      updatedEvents = events.map(e => e.id === editingEventId ? newEvent : e);
    } else {
      updatedEvents = [...events, newEvent];
    }

    setEvents(updatedEvents);
    localStorage.setItem("gyouji-events", JSON.stringify(updatedEvents));

    // Reset and close
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-slide-up pb-20">
      {/* Calendar Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-full text-text-main">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-xl font-bold text-text-main">
          {year}年 {month + 1}月
        </h2>
        <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-full text-text-main">
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50/50">
          {weekDays.map((day, i) => (
            <div
              key={day}
              className={`py-2 text-center text-xs font-medium ${
                i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-text-light"
              }`}
            >
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 auto-rows-[80px]">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="border-b border-r border-gray-50/50 bg-gray-50/30"></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isToday =
              year === today.getFullYear() &&
              month === today.getMonth() &&
              day === today.getDate();
            const dayOfWeek = (firstDayOfMonth + i) % 7;
            const isSunday = dayOfWeek === 0;
            const isSaturday = dayOfWeek === 6;

            const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const todaysEvents = events.filter((ev) => ev.start_time?.startsWith(dateString));

            return (
              <div key={day} className="border-b border-r border-gray-50/50 p-1 relative hover:bg-orange-50/30 transition-colors">
                <span
                  className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${
                    isToday
                      ? "bg-primary text-white"
                      : isSunday
                      ? "text-red-500"
                      : isSaturday
                      ? "text-blue-500"
                      : "text-text-main"
                  }`}
                >
                  {day}
                </span>
                <div className="mt-1 space-y-1">
                  {todaysEvents.map((ev, idx) => {
                    const timeStr = ev.start_time.includes("T") && !ev.start_time.endsWith("00:00")
                      ? ev.start_time.split("T")[1].substring(0, 5)
                      : "";
                    return (
                      <div
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(ev);
                        }}
                        className="text-[10px] truncate bg-orange-100 text-orange-800 rounded px-1 py-0.5 cursor-pointer hover:bg-orange-200 transition-colors shadow-sm"
                      >
                        {timeStr} {ev.title}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4 z-40">
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 ${
            isMenuOpen ? "bg-gray-800 text-white rotate-45" : "bg-primary text-white hover:scale-105"
          }`}
        >
          <Plus size={28} />
        </button>
      </div>

      {/* Action Sheet Menu */}
      {isMenuOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
            onClick={() => setIsMenuOpen(false)}
          ></div>
          <div className="fixed bottom-36 right-4 z-40 flex flex-col gap-3 animate-slide-up">
            <button 
              onClick={openCreateModal}
              className="flex items-center gap-3 bg-white px-4 py-3 rounded-full shadow-lg border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <span className="text-sm font-bold text-text-main">手動で予定を追加</span>
              <div className="bg-blue-100 text-blue-600 p-2 rounded-full">
                <Edit3 size={18} />
              </div>
            </button>
            <Link 
              href="/print"
              className="flex items-center gap-3 bg-white px-4 py-3 rounded-full shadow-lg border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <span className="text-sm font-bold text-text-main">プリントから自動追加</span>
              <div className="bg-orange-100 text-primary p-2 rounded-full">
                <Camera size={18} />
              </div>
            </Link>
          </div>
        </>
      )}

      {/* Manual Entry / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 shrink-0">
              <h3 className="font-bold text-lg text-text-main">
                {editingEventId ? "予定の確認・編集" : "予定の追加"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-4">
              <form id="manual-event-form" onSubmit={handleManualSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light">タイトル <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="例：保護者会"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light">日付 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-light">開始時間</label>
                    <input
                      type="time"
                      value={newStartTime}
                      onChange={(e) => setNewStartTime(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-text-light">終了時間</label>
                    <input
                      type="time"
                      value={newEndTime}
                      onChange={(e) => setNewEndTime(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light">場所</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="例：体育館"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-text-light">メモ・持ち物</label>
                  <textarea
                    rows={3}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="例：上履き、筆記用具"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </form>

              {editingEventId && (
                <div className="mt-6 pt-4 border-t border-red-100">
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-100 transition-colors border border-red-200 shadow-sm"
                  >
                    <Trash2 size={18} /> この予定を削除する
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 shrink-0 flex flex-col gap-2 bg-white">
              <button
                type="submit"
                form="manual-event-form"
                className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-colors shadow-sm"
              >
                <Save size={18} /> {editingEventId ? "更新して保存" : "カレンダーに保存"}
              </button>
              <button
                type="button"
                onClick={handleManualSubmitWithGCal}
                className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-200 font-bold py-3 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
              >
                <CalendarPlus size={18} className="text-blue-500" /> Googleカレンダーにも追加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
