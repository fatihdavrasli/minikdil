import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, remove, update } from 'firebase/database';
import {
  Volume2, Turtle, Star, Sparkles, BookOpen, Gamepad2,
  ShieldCheck, Plus, Trash2, Users, RotateCcw, CheckCircle2,
  XCircle, Baby, Smile, GraduationCap, Rocket, Heart, LogOut,
  UserPlus, LogIn, Play, Award, ArrowRight
} from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyBx2C8_31HMQKH-AJW5qFRPvkw_TmM2DJY",
  authDomain: "minikdil.firebaseapp.com",
  databaseURL: "https://minikdil-default-rtdb.firebaseio.com",
  projectId: "minikdil",
  storageBucket: "minikdil.firebasestorage.app",
  messagingSenderId: "955756814763",
  appId: "1:955756814763:web:3bbe7a6048e50dbcc7f2ee",
  measurementId: "G-73Q07WXTPL"
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
} catch (e) {
  console.warn("Firebase yerel modda çalışıyor:", e);
}

const ADMIN_PASS = "fd1234";

const AGE_GROUPS = [
  {
    id: "0-2",
    title: "0–2 Yaş",
    subtitle: "Bebeklik • İlk Sesler & Büyük Kartlar",
    color: "from-pink-500 to-rose-500",
    bgLight: "bg-pink-50 border-pink-200 text-pink-700",
    badge: "Dokun & Dinle",
    icon: Baby,
    previewEmoji: "🐱",
    previewWord: "Cat"
  },
  {
    id: "3-5",
    title: "3–5 Yaş",
    subtitle: "Okul Öncesi • Görsel Eşleştirme",
    color: "from-amber-400 to-orange-500",
    bgLight: "bg-amber-50 border-amber-200 text-amber-700",
    badge: "Sesli Bulmaca",
    icon: Smile,
    previewEmoji: "🌈",
    previewWord: "Rainbow"
  },
  {
    id: "6-8",
    title: "6–8 Yaş",
    subtitle: "İlkokul • Kelimeler & Kısa Cümleler",
    color: "from-emerald-400 to-teal-600",
    bgLight: "bg-emerald-50 border-emerald-200 text-emerald-700",
    badge: "Okuma & Oyun",
    icon: GraduationCap,
    previewEmoji: "📚",
    previewWord: "Book"
  },
  {
    id: "9-12",
    title: "9–12 Yaş",
    subtitle: "Okul Çağı • Günlük Kalıplar & Quiz",
    color: "from-indigo-500 to-purple-600",
    bgLight: "bg-indigo-50 border-indigo-200 text-indigo-700",
    badge: "Hızlı Düello",
    icon: Rocket,
    previewEmoji: "🚀",
    previewWord: "Space"
  }
];

const DEFAULT_CARDS = [
  { id: "c1", age: "0-2", category: "Hayvanlar", emoji: "🐱", en: "Cat", tr: "Kedi", sentence: "Meow! A cute cat.", color: "bg-rose-100" },
  { id: "c2", age: "0-2", category: "Hayvanlar", emoji: "🐶", en: "Dog", tr: "Köpek", sentence: "Woof! Happy dog.", color: "bg-amber-100" },
  { id: "c3", age: "0-2", category: "Hayvanlar", emoji: "🐮", en: "Cow", tr: "İnek", sentence: "Moo! Big cow.", color: "bg-emerald-100" },
  { id: "c4", age: "0-2", category: "Hayvanlar", emoji: "🦆", en: "Duck", tr: "Ördek", sentence: "Quack! Yellow duck.", color: "bg-yellow-100" },
  { id: "c5", age: "0-2", category: "Meyveler", emoji: "🍎", en: "Apple", tr: "Elma", sentence: "Red apple.", color: "bg-red-100" },
  { id: "c6", age: "0-2", category: "Meyveler", emoji: "🍌", en: "Banana", tr: "Muz", sentence: "Yellow banana.", color: "bg-yellow-100" },
  { id: "c7", age: "0-2", category: "Renkler", emoji: "🔴", en: "Red", tr: "Kırmızı", sentence: "This is red.", color: "bg-red-100" },
  { id: "c8", age: "0-2", category: "Renkler", emoji: "🔵", en: "Blue", tr: "Mavi", sentence: "This is blue.", color: "bg-blue-100" },
  { id: "c9", age: "0-2", category: "Aile", emoji: "👩", en: "Mom", tr: "Anne", sentence: "I love Mom.", color: "bg-pink-100" },
  { id: "c10", age: "0-2", category: "Aile", emoji: "👨", en: "Dad", tr: "Baba", sentence: "I love Dad.", color: "bg-sky-100" },

  { id: "c11", age: "3-5", category: "Taşıtlar", emoji: "🚗", en: "Car", tr: "Araba", sentence: "The car is fast.", color: "bg-red-100" },
  { id: "c12", age: "3-5", category: "Taşıtlar", emoji: "✈️", en: "Airplane", tr: "Uçak", sentence: "Look at the airplane!", color: "bg-sky-100" },
  { id: "c13", age: "3-5", category: "Taşıtlar", emoji: "🚂", en: "Train", tr: "Tren", sentence: "Choo choo train.", color: "bg-amber-100" },
  { id: "c14", age: "3-5", category: "Sayılar", emoji: "1️⃣", en: "One", tr: "Bir", sentence: "One sun in the sky.", color: "bg-orange-100" },
  { id: "c15", age: "3-5", category: "Sayılar", emoji: "2️⃣", en: "Two", tr: "İki", sentence: "I have two hands.", color: "bg-teal-100" },
  { id: "c16", age: "3-5", category: "Sayılar", emoji: "3️⃣", en: "Three", tr: "Üç", sentence: "Three little birds.", color: "bg-indigo-100" },
  { id: "c17", age: "3-5", category: "Doğa", emoji: "☀️", en: "Sun", tr: "Güneş", sentence: "The sun is bright.", color: "bg-yellow-100" },
  { id: "c18", age: "3-5", category: "Doğa", emoji: "🌈", en: "Rainbow", tr: "Gökkuşağı", sentence: "Colorful rainbow!", color: "bg-purple-100" },

  { id: "c19", age: "6-8", category: "Okul", emoji: "📚", en: "Book", tr: "Kitap", sentence: "I read a book every day.", color: "bg-blue-100" },
  { id: "c20", age: "6-8", category: "Okul", emoji: "✏️", en: "Pencil", tr: "Kurşun Kalem", sentence: "This is my yellow pencil.", color: "bg-amber-100" },
  { id: "c21", age: "6-8", category: "Okul", emoji: "🎒", en: "School Bag", tr: "Okul Çantası", sentence: "My school bag is heavy.", color: "bg-emerald-100" },
  { id: "c22", age: "6-8", category: "Duygular", emoji: "😄", en: "Happy", tr: "Mutlu", sentence: "I am very happy today!", color: "bg-yellow-100" },
  { id: "c23", age: "6-8", category: "Duygular", emoji: "😴", en: "Sleepy", tr: "Uykulu", sentence: "The baby is sleepy.", color: "bg-indigo-100" },
  { id: "c24", age: "6-8", category: "Yiyecekler", emoji: "🥛", en: "Milk", tr: "Süt", sentence: "I drink milk in the morning.", color: "bg-slate-100" },
  { id: "c25", age: "6-8", category: "Yiyecekler", emoji: "🥚", en: "Egg", tr: "Yumurta", sentence: "I eat an egg for breakfast.", color: "bg-orange-100" },

  { id: "c26", age: "9-12", category: "Günlük Kalıplar", emoji: "🤝", en: "Nice to meet you", tr: "Tanıştığımıza memnun oldum", sentence: "Hello! Nice to meet you.", color: "bg-indigo-100" },
  { id: "c27", age: "9-12", category: "Günlük Kalıplar", emoji: "🧭", en: "Where is the library?", tr: "Kütüphane nerede?", sentence: "Excuse me, where is the library?", color: "bg-cyan-100" },
  { id: "c28", age: "9-12", category: "Teknoloji", emoji: "💻", en: "Computer", tr: "Bilgisayar", sentence: "I learn coding on my computer.", color: "bg-violet-100" },
  { id: "c29", age: "9-12", category: "Teknoloji", emoji: "🚀", en: "Space", tr: "Uzay", sentence: "Astronauts travel into space.", color: "bg-purple-100" },
  { id: "c30", age: "9-12", category: "Zaman & Hava", emoji: "⛈️", en: "Thunderstorm", tr: "Gök Gürültülü Fırtına", sentence: "There is a thunderstorm outside.", color: "bg-slate-200" },
  { id: "c31", age: "9-12", category: "Zaman & Hava", emoji: "⏰", en: "What time is it?", tr: "Saat kaç?", sentence: "Can you tell me what time is it?", color: "bg-rose-100" }
];

export default function App() {
  const [hasEntered, setHasEntered] = useState(() => {
    try {
      return localStorage.getItem("minikdil_entered") === "1";
    } catch {
      return false;
    }
  });

  const [authMode, setAuthMode] = useState("register"); // register | login
  const [regName, setRegName] = useState("");
  const [regParentNote, setRegParentNote] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginAdminPass, setLoginAdminPass] = useState("");

  const [profiles, setProfiles] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_profiles");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedAge, setSelectedAge] = useState(() => {
    try {
      return localStorage.getItem("minikdil_age") || "0-2";
    } catch {
      return "0-2";
    }
  });

  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [activeTab, setActiveTab] = useState("cards");
  const [cards, setCards] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_cards");
      return saved ? JSON.parse(saved) : DEFAULT_CARDS;
    } catch {
      return DEFAULT_CARDS;
    }
  });

  const [stars, setStars] = useState(() => {
    try {
      return Number(localStorage.getItem("minikdil_stars") || 0);
    } catch {
      return 0;
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_favs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [childName, setChildName] = useState(() => {
    try {
      return localStorage.getItem("minikdil_child") || "Minik Kaşif";
    } catch {
      return "Minik Kaşif";
    }
  });

  const [activeCard, setActiveCard] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState("");
  const [newCard, setNewCard] = useState({
    age: "0-2",
    category: "Hayvanlar",
    emoji: "🦁",
    en: "",
    tr: "",
    sentence: "",
    color: "bg-amber-100"
  });

  const [quizQuestion, setQuizQuestion] = useState(null);
  const [quizOptions, setQuizOptions] = useState([]);
  const [quizResult, setQuizResult] = useState(null);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2000);
  };

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_entered", hasEntered ? "1" : "0");
    } catch {}
  }, [hasEntered]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_profiles", JSON.stringify(profiles));
    } catch {}
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_age", selectedAge);
    } catch {}
  }, [selectedAge]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_cards", JSON.stringify(cards));
    } catch {}
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_stars", String(stars));
    } catch {}
  }, [stars]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_favs", JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_child", childName);
    } catch {}
  }, [childName]);

  useEffect(() => {
    if (!db) return;

    const cardsRef = ref(db, "minikdil/cards");
    const unsubCards = onValue(cardsRef, (snap) => {
      const data = snap.val();
      if (data && typeof data === "object") {
        const list = Object.values(data);
        if (list.length > 0) setCards(list);
      } else {
        DEFAULT_CARDS.forEach((item) => {
          set(ref(db, `minikdil/cards/${item.id}`), item);
        });
      }
    });

    const userId = "user_" + (localStorage.getItem("minikdil_uid") || (() => {
      const id = Math.random().toString(36).slice(2, 9);
      localStorage.setItem("minikdil_uid", id);
      return id;
    })());

    const presenceRef = ref(db, `minikdil/users/${userId}`);
    update(presenceRef, {
      id: userId,
      name: childName,
      age: selectedAge,
      stars,
      lastSeen: Date.now()
    });

    const usersRef = ref(db, "minikdil/users");
    const unsubUsers = onValue(usersRef, (snap) => {
      const val = snap.val();
      if (val) {
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        const recent = Object.values(val).filter((u) => (u.lastSeen || 0) >= cutoff);
        setOnlineUsers(recent.sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)));
      }
    });

    return () => {
      unsubCards();
      unsubUsers();
    };
  }, [selectedAge, stars, childName]);

  const speakText = (text, rate = 0.95, lang = "en-US") => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = selectedAge === "0-2" ? 1.15 : 1.0;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn("Ses hatası:", e);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const cleanName = regName.trim() || "Minik Kaşif";
    const newProfile = {
      id: "p_" + Date.now(),
      name: cleanName,
      age: selectedAge,
      parentNote: regParentNote.trim(),
      stars: stars || 0,
      createdAt: Date.now()
    };

    setChildName(cleanName);
    setProfiles((prev) => [newProfile, ...prev.filter((p) => p.name.toLowerCase() !== cleanName.toLowerCase())].slice(0, 8));

    if (db) {
      set(ref(db, `minikdil/profiles/${newProfile.id}`), newProfile);
    }

    setHasEntered(true);
    setActiveTab("cards");
    speakText(`Welcome ${cleanName}!`, 0.95, "en-US");
    showToast(`Hoş geldin ${cleanName}!`);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const trimmed = loginName.trim();

    if (trimmed.toUpperCase() === "FD" && loginAdminPass === ADMIN_PASS) {
      setChildName("FD");
      setIsAdmin(true);
      setHasEntered(true);
      setActiveTab("admin");
      showToast("FD Yönetici girişi yapıldı");
      return;
    }

    if (!trimmed) {
      showToast("Lütfen profil adı girin");
      return;
    }

    const found = profiles.find((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (found) {
      setChildName(found.name);
      if (found.age) setSelectedAge(found.age);
      if (typeof found.stars === "number") setStars(found.stars);
      setHasEntered(true);
      setActiveTab("cards");
      speakText(`Welcome back ${found.name}!`, 0.95, "en-US");
      showToast(`Tekrar hoş geldin ${found.name}!`);
      return;
    }

    setChildName(trimmed);
    setHasEntered(true);
    setActiveTab("cards");
    speakText(`Hello ${trimmed}!`, 0.95, "en-US");
    showToast(`${trimmed} profiliyle giriş yapıldı`);
  };

  const handleQuickProfileSelect = (prof) => {
    setChildName(prof.name);
    if (prof.age) setSelectedAge(prof.age);
    if (typeof prof.stars === "number") setStars(prof.stars);
    setHasEntered(true);
    setActiveTab("cards");
    speakText(`Welcome ${prof.name}!`, 0.95, "en-US");
  };

  const ageCards = useMemo(() => {
    return cards.filter((c) => c.age === selectedAge);
  }, [cards, selectedAge]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(ageCards.map((c) => c.category)));
    return ["Tümü", ...cats];
  }, [ageCards]);

  const visibleCards = useMemo(() => {
    if (activeTab === "favorites") {
      return cards.filter((c) => favorites.includes(c.id));
    }
    if (selectedCategory === "Tümü") return ageCards;
    return ageCards.filter((c) => c.category === selectedCategory);
  }, [cards, favorites, ageCards, selectedCategory, activeTab]);

  const handleCardTap = (card, slow = false) => {
    setActiveCard(card);
    speakText(card.en, slow ? 0.65 : 0.95, "en-US");
    setStars((prev) => prev + 1);
    showToast(`+1 Yıldız! "${card.en}" (${card.tr})`);
  };

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const setupQuiz = (pool = ageCards.length >= 4 ? ageCards : cards) => {
    if (pool.length < 2) return;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter((item) => item.id !== target.id);
    const shuffledOthers = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target, ...shuffledOthers].sort(() => Math.random() - 0.5);
    setQuizQuestion(target);
    setQuizOptions(options);
    setQuizResult(null);
    setTimeout(() => speakText(target.en, 0.85, "en-US"), 250);
  };

  useEffect(() => {
    if (hasEntered && activeTab === "game") {
      setupQuiz();
    }
  }, [hasEntered, activeTab, selectedAge, cards]);

  const handleAnswer = (option) => {
    if (!quizQuestion || quizResult) return;
    if (option.id === quizQuestion.id) {
      setQuizResult("correct");
      setStars((prev) => prev + 3);
      speakText("Great job!", 1.0, "en-US");
      setTimeout(() => setupQuiz(), 1300);
    } else {
      setQuizResult("wrong");
      speakText(quizQuestion.en, 0.75, "en-US");
      setTimeout(() => setQuizResult(null), 900);
    }
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.en.trim() || !newCard.tr.trim()) return;
    const item = {
      id: "c_" + Date.now(),
      age: newCard.age,
      category: newCard.category.trim() || "Genel",
      emoji: newCard.emoji.trim() || "⭐",
      en: newCard.en.trim(),
      tr: newCard.tr.trim(),
      sentence: newCard.sentence.trim() || `This is a ${newCard.en.trim().toLowerCase()}.`,
      color: newCard.color || "bg-indigo-100"
    };
    setCards((prev) => [item, ...prev]);
    if (db) {
      set(ref(db, `minikdil/cards/${item.id}`), item);
    }
    setNewCard({ ...newCard, en: "", tr: "", sentence: "" });
    showToast("Yeni kelime kartı eklendi!");
  };

  const handleDeleteCard = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    if (db) {
      remove(ref(db, `minikdil/cards/${id}`));
    }
  };

  const currentAgeObj = AGE_GROUPS.find((g) => g.id === selectedAge) || AGE_GROUPS[0];

  if (!hasEntered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500 flex items-center justify-center p-4 text-slate-800">
        {feedback && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-950 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl">
            {feedback}
          </div>
        )}

        <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/60 overflow-hidden">
          {/* ÜST VİTRİN */}
          <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-purple-900 text-white p-6 relative">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                0–12 YAŞ GÖRSEL & SESLİ İNGİLİZCE
              </div>
              <span className="text-xs font-extrabold text-amber-300 bg-amber-400/15 px-2.5 py-1 rounded-full">
                PWA Hazır
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black tracking-tight">MinikDil</h1>
                <p className="text-xs text-indigo-100/90 mt-1 leading-relaxed">
                  Bebeklikten ilkokula yaşa özel görsel kartlar, yavaş telaffuz ve ödüllü sesli oyunlar.
                </p>
              </div>

              <button
                type="button"
                onClick={() => speakText(currentAgeObj.previewWord, 0.85, "en-US")}
                className="shrink-0 w-20 h-20 rounded-3xl bg-white/15 hover:bg-white/25 border border-white/20 flex flex-col items-center justify-center transition active:scale-95"
                title="Örnek sesi dinle"
              >
                <span className="text-3xl leading-none">{currentAgeObj.previewEmoji}</span>
                <span className="text-[11px] font-extrabold mt-1 flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-amber-300" /> {currentAgeObj.previewWord}
                </span>
              </button>
            </div>

            {/* 3 HIZLI DEĞER KARTI */}
            <div className="grid grid-cols-3 gap-2 mt-5 text-center">
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-amber-300">4 Yaş Grubu</div>
                <div className="text-[10px] text-indigo-100">0-2 / 3-5 / 6-8 / 9-12</div>
              </div>
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-emerald-300">Canlı Ses</div>
                <div className="text-[10px] text-indigo-100">Normal & Yavaş</div>
              </div>
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-pink-300">Yıldız Sistemi</div>
                <div className="text-[10px] text-indigo-100">Oyun & İlerleme</div>
              </div>
            </div>
          </div>

          {/* FORM GÖVDESİ */}
          <div className="p-5 space-y-4">
            {/* KAYIT / GİRİŞ SEÇİCİ */}
            <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                  authMode === "register"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <UserPlus className="w-4 h-4" /> Yeni Profil Kaydı
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-extrabold transition ${
                  authMode === "login"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <LogIn className="w-4 h-4" /> Giriş Yap
              </button>
            </div>

            {/* YAŞ GRUBU SEÇİMİ */}
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-2">
                Öğrenci Yaş Grubu Seçin
              </label>
              <div className="grid grid-cols-2 gap-2">
                {AGE_GROUPS.map((g) => {
                  const Icon = g.icon;
                  const active = selectedAge === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setSelectedAge(g.id);
                        speakText(g.previewWord, 0.85, "en-US");
                      }}
                      className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                        active
                          ? `bg-gradient-to-r ${g.color} text-white border-transparent shadow-md`
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? "bg-white/20" : "bg-white border border-slate-200"}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black leading-tight">{g.title}</div>
                        <div className={`text-[10px] truncate ${active ? "text-white/90" : "text-slate-500"}`}>
                          {g.badge}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {authMode === "register" ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Çocuk / Öğrenci Adı
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Örn: Zeynep, Emir veya Minik Kaşif"
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-3 text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Ebeveyn Notu / Hedef (İsteğe Bağlı)
                  </label>
                  <input
                    type="text"
                    value={regParentNote}
                    onChange={(e) => setRegParentNote(e.target.value)}
                    placeholder="Örn: Günde 10 dakika hayvan ve renk kelimeleri"
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-2.5 text-xs bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99]"
                >
                  <Play className="w-4 h-4 fill-white" /> Profil Oluştur ve Başla
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Profil Adı veya Yönetici Kullanıcı Adı
                  </label>
                  <input
                    type="text"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="Profil adı veya FD"
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-3 text-sm bg-white"
                  />
                </div>

                {loginName.trim().toUpperCase() === "FD" && (
                  <div>
                    <label className="block text-xs font-extrabold text-slate-700 mb-1">
                      FD Yönetici Şifresi
                    </label>
                    <input
                      type="password"
                      value={loginAdminPass}
                      onChange={(e) => setLoginAdminPass(e.target.value)}
                      placeholder="Yönetici şifresi"
                      className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-2.5 text-sm bg-white"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99]"
                >
                  Giriş Yap <ArrowRight className="w-4 h-4" />
                </button>

                {profiles.length > 0 && (
                  <div className="pt-1">
                    <div className="text-[11px] font-bold text-slate-500 mb-1.5">Kayıtlı Profiller:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {profiles.map((prof) => (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => handleQuickProfileSelect(prof)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 flex items-center gap-1"
                        >
                          <Award className="w-3.5 h-3.5" /> {prof.name} ({prof.age})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setHasEntered(true);
                setActiveTab("cards");
              }}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 py-1"
            >
              Kayıt olmadan seçili yaş grubuyla hemen incele →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-amber-50 text-slate-800 pb-24">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${currentAgeObj.color} flex items-center justify-center text-white shadow`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-tight text-slate-900">MinikDil</h1>
              <p className="text-xs text-slate-500">{childName} • {currentAgeObj.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full font-bold text-sm border border-amber-200">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              <span>{stars}</span>
            </div>
            <button
              onClick={() => setHasEntered(false)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Giriş / Profil Ekranı"
            >
              <LogIn className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveTab(activeTab === "admin" ? "cards" : "admin")}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="FD Yönetim"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="max-w-xl mx-auto mt-3 grid grid-cols-4 gap-1.5">
          {AGE_GROUPS.map((group) => {
            const Icon = group.icon;
            const active = selectedAge === group.id;
            return (
              <button
                key={group.id}
                onClick={() => {
                  setSelectedAge(group.id);
                  setSelectedCategory("Tümü");
                  setActiveCard(null);
                  if (activeTab === "admin") setActiveTab("cards");
                }}
                className={`py-2 px-1.5 rounded-2xl text-center transition border ${
                  active
                    ? `bg-gradient-to-br ${group.color} text-white border-transparent shadow-sm scale-[1.02]`
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4 mx-auto mb-0.5" />
                <div className="text-xs font-bold leading-tight">{group.title}</div>
                <div className={`text-[10px] leading-tight truncate ${active ? "text-white/90" : "text-slate-400"}`}>
                  {group.badge}
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {feedback && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-40 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          {feedback}
        </div>
      )}

      <main className="max-w-xl mx-auto px-4 pt-4">
        {(activeTab === "cards" || activeTab === "favorites") && (
          <>
            <div className={`rounded-3xl p-4 mb-4 border ${currentAgeObj.bgLight}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-sm">{currentAgeObj.title} — {currentAgeObj.subtitle}</div>
                  <div className="text-xs opacity-85 mt-0.5">
                    {selectedAge === "0-2"
                      ? "Büyük resimlere dokun, kelimeyi yüksek sesle dinle ve yıldız topla."
                      : "Karta dokununca okunur; yavaş okuma için kaplumbağa butonunu kullan."}
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/80">
                  {visibleCards.length} Kart
                </span>
              </div>
            </div>

            {activeTab === "cards" && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {activeCard && (
              <div className={`rounded-3xl p-5 mb-4 border-2 border-indigo-200 shadow-sm ${activeCard.color}`}>
                <div className="flex items-start justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/80 text-slate-700">
                    {activeCard.age} Yaş • {activeCard.category}
                  </span>
                  <button
                    onClick={() => setActiveCard(null)}
                    className="text-xs font-bold text-slate-600 bg-white/70 px-2.5 py-1 rounded-full"
                  >
                    Kapat
                  </button>
                </div>

                <div className="text-center my-3">
                  <div className={selectedAge === "0-2" ? "text-8xl mb-2" : "text-6xl mb-2"}>{activeCard.emoji}</div>
                  <div className="text-3xl font-black text-slate-900">{activeCard.en}</div>
                  {selectedAge !== "0-2" && (
                    <div className="text-base font-bold text-slate-700 mt-1">{activeCard.tr}</div>
                  )}
                  <p className="text-sm italic text-slate-700 mt-2 bg-white/70 inline-block px-3 py-1 rounded-xl">
                    "{activeCard.sentence}"
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2.5 mt-3">
                  <button
                    onClick={() => speakText(activeCard.en, 0.95, "en-US")}
                    className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-2xl text-xs font-bold shadow"
                  >
                    <Volume2 className="w-4 h-4" /> Dinle
                  </button>
                  <button
                    onClick={() => speakText(activeCard.en, 0.6, "en-US")}
                    className="flex items-center gap-1.5 bg-white text-slate-800 px-4 py-2.5 rounded-2xl text-xs font-bold border border-slate-200"
                  >
                    <Turtle className="w-4 h-4" /> Yavaş
                  </button>
                  {selectedAge !== "0-2" && (
                    <button
                      onClick={() => speakText(activeCard.sentence, 0.9, "en-US")}
                      className="flex items-center gap-1.5 bg-emerald-600 text-white px-3.5 py-2.5 rounded-2xl text-xs font-bold"
                    >
                      Cümle
                    </button>
                  )}
                </div>
              </div>
            )}

            {visibleCards.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
                <p className="font-bold text-slate-700">Bu görünümde gösterilecek kart yok.</p>
                <p className="text-xs text-slate-500 mt-1">Başka bir yaş grubu veya kategori seçebilirsin.</p>
              </div>
            ) : (
              <div className={`grid gap-3 ${selectedAge === "0-2" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
                {visibleCards.map((card) => {
                  const isFav = favorites.includes(card.id);
                  return (
                    <div
                      key={card.id}
                      onClick={() => handleCardTap(card, selectedAge === "0-2")}
                      className={`relative rounded-3xl p-4 border border-white shadow-sm cursor-pointer transition hover:-translate-y-0.5 active:scale-95 ${card.color}`}
                    >
                      <button
                        onClick={(e) => toggleFavorite(e, card.id)}
                        className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 text-rose-500"
                        title="Favori"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? "fill-rose-500" : ""}`} />
                      </button>

                      <div className="text-xs font-bold text-slate-600/80 mb-1">{card.category}</div>
                      <div className={selectedAge === "0-2" ? "text-6xl text-center my-3" : "text-4xl text-center my-2"}>
                        {card.emoji}
                      </div>
                      <div className="text-center font-extrabold text-slate-900 text-base">{card.en}</div>
                      {selectedAge !== "0-2" && (
                        <div className="text-center text-xs font-semibold text-slate-600 mt-0.5">{card.tr}</div>
                      )}

                      <div className="mt-3 flex items-center justify-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCardTap(card, false);
                          }}
                          className="p-2 rounded-xl bg-white/85 text-indigo-700"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCardTap(card, true);
                          }}
                          className="p-2 rounded-xl bg-white/85 text-slate-700"
                        >
                          <Turtle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "game" && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Sesi Dinle & Seç</h2>
                <p className="text-xs text-slate-500">Doğru cevaba +3 yıldız • {currentAgeObj.title}</p>
              </div>
              <button
                onClick={() => setupQuiz()}
                className="flex items-center gap-1 text-xs font-bold bg-slate-100 px-3 py-2 rounded-xl text-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Yeni Soru
              </button>
            </div>

            {quizQuestion && (
              <>
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-center mb-4">
                  <p className="text-xs font-bold text-indigo-600 mb-2">Duyduğun kelimeyi bul:</p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => speakText(quizQuestion.en, 0.9, "en-US")}
                      className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm shadow"
                    >
                      <Volume2 className="w-4 h-4" /> Tekrar Dinle
                    </button>
                    <button
                      onClick={() => speakText(quizQuestion.en, 0.6, "en-US")}
                      className="flex items-center gap-1.5 bg-white text-slate-700 px-3.5 py-2.5 rounded-2xl font-bold text-xs border border-indigo-200"
                    >
                      <Turtle className="w-4 h-4" /> Yavaş
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {quizOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleAnswer(opt)}
                      className={`p-4 rounded-3xl border-2 text-center transition ${opt.color} border-transparent hover:border-indigo-400 active:scale-95`}
                    >
                      <div className="text-5xl mb-2">{opt.emoji}</div>
                      <div className="font-extrabold text-slate-900 text-sm">{opt.en}</div>
                      {selectedAge !== "0-2" && (
                        <div className="text-xs text-slate-600">{opt.tr}</div>
                      )}
                    </button>
                  ))}
                </div>

                {quizResult === "correct" && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-2xl font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" /> Harika! Doğru bildin (+3 Yıldız)
                  </div>
                )}

                {quizResult === "wrong" && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-2xl font-bold text-sm">
                    <XCircle className="w-5 h-5" /> Tekrar deneyelim!
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "admin" && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-5">
            {!isAdmin ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <h2 className="font-extrabold text-base text-slate-900">FD Yönetim Girişi</h2>
                </div>
                <input
                  type="password"
                  value={adminPassInput}
                  onChange={(e) => setAdminPassInput(e.target.value)}
                  placeholder="Yönetici şifresi"
                  className="w-full border border-slate-300 rounded-2xl px-4 py-2.5 text-sm"
                />
                <button
                  onClick={() => {
                    if (adminPassInput === ADMIN_PASS) {
                      setIsAdmin(true);
                      setAdminPassInput("");
                    } else {
                      showToast("Şifre hatalı");
                    }
                  }}
                  className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-2xl text-sm"
                >
                  Giriş Yap
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="font-extrabold text-base text-slate-900">FD Yönetim Paneli</h2>
                    <p className="text-xs text-slate-500">Kart ekleme/silme & 24 saatlik aktif kullanıcılar</p>
                  </div>
                  <button
                    onClick={() => setIsAdmin(false)}
                    className="flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Çıkış
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Profil / Çocuk Adı</label>
                  <input
                    type="text"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="w-full border border-slate-300 rounded-2xl px-3.5 py-2 text-sm"
                  />
                </div>

                <form onSubmit={handleAddCard} className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-200">
                  <div className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" /> Yeni Görsel Kart Ekle
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newCard.age}
                      onChange={(e) => setNewCard({ ...newCard, age: e.target.value })}
                      className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs bg-white"
                    >
                      <option value="0-2">0-2 Yaş</option>
                      <option value="3-5">3-5 Yaş</option>
                      <option value="6-8">6-8 Yaş</option>
                      <option value="9-12">9-12 Yaş</option>
                    </select>
                    <input
                      type="text"
                      value={newCard.category}
                      onChange={(e) => setNewCard({ ...newCard, category: e.target.value })}
                      placeholder="Kategori"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={newCard.emoji}
                      onChange={(e) => setNewCard({ ...newCard, emoji: e.target.value })}
                      placeholder="Emoji"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white text-center"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newCard.en}
                      onChange={(e) => setNewCard({ ...newCard, en: e.target.value })}
                      placeholder="İngilizce (örn: Lion)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                      required
                    />
                    <input
                      type="text"
                      value={newCard.tr}
                      onChange={(e) => setNewCard({ ...newCard, tr: e.target.value })}
                      placeholder="Türkçe (örn: Aslan)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                      required
                    />
                  </div>

                  <input
                    type="text"
                    value={newCard.sentence}
                    onChange={(e) => setNewCard({ ...newCard, sentence: e.target.value })}
                    placeholder="Örnek İngilizce cümle (opsiyonel)"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                  />

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-xs"
                  >
                    Kartı Kaydet ve Yayınla
                  </button>
                </form>

                <div>
                  <div className="font-bold text-sm text-slate-800 flex items-center gap-1.5 mb-2">
                    <Users className="w-4 h-4 text-emerald-600" /> Son 24 Saat Aktif Profiller ({onlineUsers.length})
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {onlineUsers.length === 0 ? (
                      <p className="text-xs text-slate-400">Firebase bağlandığında canlı profiller burada listelenir.</p>
                    ) : (
                      onlineUsers.map((u) => (
                        <div key={u.id} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                          <span className="font-bold text-slate-700">{u.name || "Kullanıcı"} ({u.age})</span>
                          <span className="font-semibold text-amber-600">⭐ {u.stars || 0}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <div className="font-bold text-sm text-slate-800 mb-2">Mevcut Kartlar ({cards.length})</div>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {cards.map((c) => (
                      <div key={c.id} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                        <span>{c.emoji} <b>{c.en}</b> — {c.tr} <span className="text-slate-400">({c.age})</span></span>
                        <button
                          onClick={() => handleDeleteCard(c.id)}
                          className="text-rose-600 p-1 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-2">
        <div className="max-w-xl mx-auto grid grid-cols-3 gap-2">
          <button
            onClick={() => setActiveTab("cards")}
            className={`flex flex-col items-center py-1.5 rounded-2xl text-xs font-bold transition ${
              activeTab === "cards" ? "bg-indigo-50 text-indigo-700" : "text-slate-500"
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            Kartlar
          </button>
          <button
            onClick={() => setActiveTab("game")}
            className={`flex flex-col items-center py-1.5 rounded-2xl text-xs font-bold transition ${
              activeTab === "game" ? "bg-amber-50 text-amber-700" : "text-slate-500"
            }`}
          >
            <Gamepad2 className="w-5 h-5 mb-0.5" />
            Sesli Oyun
          </button>
          <button
            onClick={() => setActiveTab("favorites")}
            className={`flex flex-col items-center py-1.5 rounded-2xl text-xs font-bold transition ${
              activeTab === "favorites" ? "bg-rose-50 text-rose-700" : "text-slate-500"
            }`}
          >
            <Heart className="w-5 h-5 mb-0.5" />
            Favoriler ({favorites.length})
          </button>
        </div>
      </nav>
    </div>
  );
}
