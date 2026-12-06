import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, remove, update } from 'firebase/database';
import {
  Volume2, Turtle, Star, Sparkles, BookOpen, Gamepad2,
  ShieldCheck, Plus, Trash2, Users, RotateCcw, CheckCircle2,
  XCircle, Baby, Smile, GraduationCap, Rocket, Heart, LogOut,
  UserPlus, LogIn, Play, Award, ArrowRight, Lock, Unlock, Mail, Trophy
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
const TOTAL_LEVELS = 100;
const CARDS_PER_LEVEL = 100;
const PASS_THRESHOLD = 0.75; // %75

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

const GUEST_CARDS = [
  { id: "g1", age: "0-2", category: "Hayvanlar", emoji: "🐱", en: "Cat", tr: "Kedi", sentence: "Meow! A cute cat.", color: "bg-rose-100" },
  { id: "g2", age: "0-2", category: "Hayvanlar", emoji: "🐶", en: "Dog", tr: "Köpek", sentence: "Woof! Happy dog.", color: "bg-amber-100" },
  { id: "g3", age: "0-2", category: "Meyveler", emoji: "🍎", en: "Apple", tr: "Elma", sentence: "Red apple.", color: "bg-red-100" },
  { id: "g4", age: "0-2", category: "Aile", emoji: "👩", en: "Mom", tr: "Anne", sentence: "I love Mom.", color: "bg-pink-100" },
  { id: "g5", age: "0-2", category: "Aile", emoji: "👨", en: "Dad", tr: "Baba", sentence: "I love Dad.", color: "bg-sky-100" },
  { id: "g6", age: "0-2", category: "Renkler", emoji: "🔵", en: "Blue", tr: "Mavi", sentence: "This is blue.", color: "bg-blue-100" },

  { id: "g7", age: "3-5", category: "Taşıtlar", emoji: "🚗", en: "Car", tr: "Araba", sentence: "The car is fast.", color: "bg-red-100" },
  { id: "g8", age: "3-5", category: "Taşıtlar", emoji: "✈️", en: "Airplane", tr: "Uçak", sentence: "Look at the airplane!", color: "bg-sky-100" },
  { id: "g9", age: "3-5", category: "Doğa", emoji: "☀️", en: "Sun", tr: "Güneş", sentence: "The sun is bright.", color: "bg-yellow-100" },
  { id: "g10", age: "3-5", category: "Doğa", emoji: "🌈", en: "Rainbow", tr: "Gökkuşağı", sentence: "Colorful rainbow!", color: "bg-purple-100" },
  { id: "g11", age: "3-5", category: "Sayılar", emoji: "1️⃣", en: "One", tr: "Bir", sentence: "One sun in the sky.", color: "bg-orange-100" },
  { id: "g12", age: "3-5", category: "Sayılar", emoji: "2️⃣", en: "Two", tr: "İki", sentence: "I have two hands.", color: "bg-teal-100" },

  { id: "g13", age: "6-8", category: "Okul", emoji: "📚", en: "Book", tr: "Kitap", sentence: "I read a book every day.", color: "bg-blue-100" },
  { id: "g14", age: "6-8", category: "Okul", emoji: "✏️", en: "Pencil", tr: "Kurşun Kalem", sentence: "This is my yellow pencil.", color: "bg-amber-100" },
  { id: "g15", age: "6-8", category: "Duygular", emoji: "😄", en: "Happy", tr: "Mutlu", sentence: "I am very happy today!", color: "bg-yellow-100" },
  { id: "g16", age: "6-8", category: "Yiyecekler", emoji: "🥛", en: "Milk", tr: "Süt", sentence: "I drink milk in the morning.", color: "bg-slate-100" },
  { id: "g17", age: "6-8", category: "Yiyecekler", emoji: "🥚", en: "Egg", tr: "Yumurta", sentence: "I eat an egg for breakfast.", color: "bg-orange-100" },
  { id: "g18", age: "6-8", category: "Okul", emoji: "🎒", en: "School Bag", tr: "Okul Çantası", sentence: "My school bag is heavy.", color: "bg-emerald-100" },

  { id: "g19", age: "9-12", category: "Günlük Kalıplar", emoji: "🤝", en: "Nice to meet you", tr: "Tanıştığımıza memnun oldum", sentence: "Hello! Nice to meet you.", color: "bg-indigo-100" },
  { id: "g20", age: "9-12", category: "Teknoloji", emoji: "💻", en: "Computer", tr: "Bilgisayar", sentence: "I learn coding on my computer.", color: "bg-violet-100" },
  { id: "g21", age: "9-12", category: "Teknoloji", emoji: "🚀", en: "Space", tr: "Uzay", sentence: "Astronauts travel into space.", color: "bg-purple-100" },
  { id: "g22", age: "9-12", category: "Zaman & Hava", emoji: "⏰", en: "What time is it?", tr: "Saat kaç?", sentence: "Can you tell me what time is it?", color: "bg-rose-100" },
  { id: "g23", age: "9-12", category: "Günlük Kalıplar", emoji: "🧭", en: "Where is the library?", tr: "Kütüphane nerede?", sentence: "Excuse me, where is the library?", color: "bg-cyan-100" },
  { id: "g24", age: "9-12", category: "Zaman & Hava", emoji: "⛈️", en: "Thunderstorm", tr: "Gök Gürültülü Fırtına", sentence: "There is a thunderstorm outside.", color: "bg-slate-200" }
];

const LEXICON = {
  "0-2": [
    { category: "Hayvanlar", emoji: "🐱", en: "Cat", tr: "Kedi" },
    { category: "Hayvanlar", emoji: "🐶", en: "Dog", tr: "Köpek" },
    { category: "Hayvanlar", emoji: "🐮", en: "Cow", tr: "İnek" },
    { category: "Hayvanlar", emoji: "🦆", en: "Duck", tr: "Ördek" },
    { category: "Hayvanlar", emoji: "🐑", en: "Sheep", tr: "Koyun" },
    { category: "Hayvanlar", emoji: "🐴", en: "Horse", tr: "At" },
    { category: "Hayvanlar", emoji: "🐰", en: "Rabbit", tr: "Tavşan" },
    { category: "Hayvanlar", emoji: "🐻", en: "Bear", tr: "Ayı" },
    { category: "Hayvanlar", emoji: "🦁", en: "Lion", tr: "Aslan" },
    { category: "Hayvanlar", emoji: "🐘", en: "Elephant", tr: "Fil" },
    { category: "Hayvanlar", emoji: "🐸", en: "Frog", tr: "Kurbağa" },
    { category: "Hayvanlar", emoji: "🐟", en: "Fish", tr: "Balık" },
    { category: "Hayvanlar", emoji: "🐦", en: "Bird", tr: "Kuş" },
    { category: "Hayvanlar", emoji: "🐝", en: "Bee", tr: "Arı" },
    { category: "Hayvanlar", emoji: "🦋", en: "Butterfly", tr: "Kelebek" },
    { category: "Meyveler", emoji: "🍎", en: "Apple", tr: "Elma" },
    { category: "Meyveler", emoji: "🍌", en: "Banana", tr: "Muz" },
    { category: "Meyveler", emoji: "🍊", en: "Orange", tr: "Portakal" },
    { category: "Meyveler", emoji: "🍓", en: "Strawberry", tr: "Çilek" },
    { category: "Meyveler", emoji: "🍉", en: "Watermelon", tr: "Karpuz" },
    { category: "Meyveler", emoji: "🍇", en: "Grapes", tr: "Üzüm" },
    { category: "Meyveler", emoji: "🍐", en: "Pear", tr: "Armut" },
    { category: "Meyveler", emoji: "🍒", en: "Cherry", tr: "Kiraz" },
    { category: "Renkler", emoji: "🔴", en: "Red", tr: "Kırmızı" },
    { category: "Renkler", emoji: "🔵", en: "Blue", tr: "Mavi" },
    { category: "Renkler", emoji: "🟡", en: "Yellow", tr: "Sarı" },
    { category: "Renkler", emoji: "🟢", en: "Green", tr: "Yeşil" },
    { category: "Renkler", emoji: "🟠", en: "Orange Color", tr: "Turuncu" },
    { category: "Renkler", emoji: "🟣", en: "Purple", tr: "Mor" },
    { category: "Renkler", emoji: "⚪", en: "White", tr: "Beyaz" },
    { category: "Renkler", emoji: "⚫", en: "Black", tr: "Siyah" },
    { category: "Aile", emoji: "👩", en: "Mom", tr: "Anne" },
    { category: "Aile", emoji: "👨", en: "Dad", tr: "Baba" },
    { category: "Aile", emoji: "👶", en: "Baby", tr: "Bebek" },
    { category: "Aile", emoji: "👵", en: "Grandma", tr: "Büyükanne" },
    { category: "Aile", emoji: "👴", en: "Grandpa", tr: "Büyükbaba" },
    { category: "Nesneler", emoji: "⚽", en: "Ball", tr: "Top" },
    { category: "Nesneler", emoji: "🍼", en: "Bottle", tr: "Biberon" },
    { category: "Nesneler", emoji: "🛏️", en: "Bed", tr: "Yatak" },
    { category: "Nesneler", emoji: "🧸", en: "Teddy Bear", tr: "Oyuncak Ayı" }
  ],
  "3-5": [
    { category: "Taşıtlar", emoji: "🚗", en: "Car", tr: "Araba" },
    { category: "Taşıtlar", emoji: "🚌", en: "Bus", tr: "Otobüs" },
    { category: "Taşıtlar", emoji: "✈️", en: "Airplane", tr: "Uçak" },
    { category: "Taşıtlar", emoji: "🚂", en: "Train", tr: "Tren" },
    { category: "Taşıtlar", emoji: "🚢", en: "Ship", tr: "Gemi" },
    { category: "Taşıtlar", emoji: "🚲", en: "Bicycle", tr: "Bisiklet" },
    { category: "Taşıtlar", emoji: "🚒", en: "Fire Truck", tr: "İtfaiye" },
    { category: "Taşıtlar", emoji: "🚁", en: "Helicopter", tr: "Helikopter" },
    { category: "Sayılar", emoji: "1️⃣", en: "One", tr: "Bir" },
    { category: "Sayılar", emoji: "2️⃣", en: "Two", tr: "İki" },
    { category: "Sayılar", emoji: "3️⃣", en: "Three", tr: "Üç" },
    { category: "Sayılar", emoji: "4️⃣", en: "Four", tr: "Dört" },
    { category: "Sayılar", emoji: "5️⃣", en: "Five", tr: "Beş" },
    { category: "Sayılar", emoji: "6️⃣", en: "Six", tr: "Altı" },
    { category: "Sayılar", emoji: "7️⃣", en: "Seven", tr: "Yedi" },
    { category: "Sayılar", emoji: "8️⃣", en: "Eight", tr: "Sekiz" },
    { category: "Sayılar", emoji: "9️⃣", en: "Nine", tr: "Dokuz" },
    { category: "Sayılar", emoji: "🔟", en: "Ten", tr: "On" },
    { category: "Doğa", emoji: "☀️", en: "Sun", tr: "Güneş" },
    { category: "Doğa", emoji: "🌙", en: "Moon", tr: "Ay" },
    { category: "Doğa", emoji: "⭐", en: "Star", tr: "Yıldız" },
    { category: "Doğa", emoji: "☁️", en: "Cloud", tr: "Bulut" },
    { category: "Doğa", emoji: "🌧️", en: "Rain", tr: "Yağmur" },
    { category: "Doğa", emoji: "❄️", en: "Snow", tr: "Kar" },
    { category: "Doğa", emoji: "🌈", en: "Rainbow", tr: "Gökkuşağı" },
    { category: "Doğa", emoji: "🌳", en: "Tree", tr: "Ağaç" },
    { category: "Doğa", emoji: "🌸", en: "Flower", tr: "Çiçek" },
    { category: "Vücudumuz", emoji: "👀", en: "Eyes", tr: "Gözler" },
    { category: "Vücudumuz", emoji: "👃", en: "Nose", tr: "Burun" },
    { category: "Vücudumuz", emoji: "👄", en: "Mouth", tr: "Ağız" },
    { category: "Vücudumuz", emoji: "👂", en: "Ears", tr: "Kulaklar" },
    { category: "Vücudumuz", emoji: "✋", en: "Hand", tr: "El" },
    { category: "Vücudumuz", emoji: "🦶", en: "Foot", tr: "Ayak" }
  ],
  "6-8": [
    { category: "Okul", emoji: "📚", en: "Book", tr: "Kitap" },
    { category: "Okul", emoji: "✏️", en: "Pencil", tr: "Kurşun Kalem" },
    { category: "Okul", emoji: "🎒", en: "School Bag", tr: "Okul Çantası" },
    { category: "Okul", emoji: "📏", en: "Ruler", tr: "Cetvel" },
    { category: "Okul", emoji: "✂️", en: "Scissors", tr: "Makas" },
    { category: "Okul", emoji: "🖍️", en: "Crayon", tr: "Boya Kalemi" },
    { category: "Okul", emoji: "🏫", en: "School", tr: "Okul" },
    { category: "Okul", emoji: "👩‍🏫", en: "Teacher", tr: "Öğretmen" },
    { category: "Duygular", emoji: "😄", en: "Happy", tr: "Mutlu" },
    { category: "Duygular", emoji: "😢", en: "Sad", tr: "Üzgün" },
    { category: "Duygular", emoji: "😴", en: "Sleepy", tr: "Uykulu" },
    { category: "Duygular", emoji: "😠", en: "Angry", tr: "Kızgın" },
    { category: "Duygular", emoji: "😲", en: "Surprised", tr: "Şaşkın" },
    { category: "Duygular", emoji: "🤩", en: "Excited", tr: "Heyecanlı" },
    { category: "Yiyecekler", emoji: "🥛", en: "Milk", tr: "Süt" },
    { category: "Yiyecekler", emoji: "🥚", en: "Egg", tr: "Yumurta" },
    { category: "Yiyecekler", emoji: "🍞", en: "Bread", tr: "Ekmek" },
    { category: "Yiyecekler", emoji: "🧀", en: "Cheese", tr: "Peynir" },
    { category: "Yiyecekler", emoji: "🥣", en: "Soup", tr: "Çorba" },
    { category: "Yiyecekler", emoji: "🥗", en: "Salad", tr: "Salata" },
    { category: "Kıyafetler", emoji: "👕", en: "T-Shirt", tr: "Tişört" },
    { category: "Kıyafetler", emoji: "👖", en: "Jeans", tr: "Kot Pantolon" },
    { category: "Kıyafetler", emoji: "👟", en: "Shoes", tr: "Ayakkabı" },
    { category: "Kıyafetler", emoji: "🧥", en: "Coat", tr: "Mont" },
    { category: "Kıyafetler", emoji: "🧢", en: "Cap", tr: "Şapka" }
  ],
  "9-12": [
    { category: "Günlük Kalıplar", emoji: "🤝", en: "Nice to meet you", tr: "Tanıştığımıza memnun oldum" },
    { category: "Günlük Kalıplar", emoji: "🧭", en: "Where is the library?", tr: "Kütüphane nerede?" },
    { category: "Günlük Kalıplar", emoji: "🙏", en: "Thank you very much", tr: "Çok teşekkür ederim" },
    { category: "Günlük Kalıplar", emoji: "🙋", en: "Can you help me?", tr: "Bana yardım edebilir misin?" },
    { category: "Günlük Kalıplar", emoji: "💬", en: "What is your favorite hobby?", tr: "En sevdiğin hobi nedir?" },
    { category: "Teknoloji", emoji: "💻", en: "Computer", tr: "Bilgisayar" },
    { category: "Teknoloji", emoji: "🚀", en: "Space", tr: "Uzay" },
    { category: "Teknoloji", emoji: "🤖", en: "Robot", tr: "Robot" },
    { category: "Teknoloji", emoji: "🛰️", en: "Satellite", tr: "Uydu" },
    { category: "Teknoloji", emoji: "🔬", en: "Microscope", tr: "Mikroskop" },
    { category: "Teknoloji", emoji: "🌍", en: "Planet Earth", tr: "Dünya Gezegeni" },
    { category: "Zaman & Hava", emoji: "⛈️", en: "Thunderstorm", tr: "Gök Gürültülü Fırtına" },
    { category: "Zaman & Hava", emoji: "⏰", en: "What time is it?", tr: "Saat kaç?" },
    { category: "Zaman & Hava", emoji: "📅", en: "Tomorrow morning", tr: "Yarın sabah" },
    { category: "Zaman & Hava", emoji: "🌤️", en: "Partly cloudy", tr: "Parçalı bulutlu" },
    { category: "Seyahat", emoji: "🗺️", en: "Adventure map", tr: "Macera haritası" },
    { category: "Seyahat", emoji: "🧳", en: "Suitcase", tr: "Bavul" },
    { category: "Seyahat", emoji: "🎟️", en: "Boarding pass", tr: "Biniş kartı" },
    { category: "Meslekler", emoji: "👨‍⚕️", en: "Doctor", tr: "Doktor" },
    { category: "Meslekler", emoji: "👨‍🚒", en: "Firefighter", tr: "İtfaiyeci" },
    { category: "Meslekler", emoji: "👩‍🚀", en: "Astronaut", tr: "Astronot" },
    { category: "Meslekler", emoji: "👨‍🍳", en: "Chef", tr: "Aşçı" }
  ]
};

const LEVEL_MODIFIERS = [
  { prefixEn: "", prefixTr: "", tag: "Temel" },
  { prefixEn: "Big ", prefixTr: "Büyük ", tag: "Sıfat" },
  { prefixEn: "Little ", prefixTr: "Küçük ", tag: "Sıfat" },
  { prefixEn: "Happy ", prefixTr: "Mutlu ", tag: "Duygu" },
  { prefixEn: "My ", prefixTr: "Benim ", tag: "Sahiplik" },
  { prefixEn: "Your ", prefixTr: "Senin ", tag: "Sahiplik" },
  { prefixEn: "New ", prefixTr: "Yeni ", tag: "Özellik" },
  { prefixEn: "Fast ", prefixTr: "Hızlı ", tag: "Özellik" },
  { prefixEn: "Colorful ", prefixTr: "Renkli ", tag: "Renk" },
  { prefixEn: "Super ", prefixTr: "Süper ", tag: "İleri" }
];

const CARD_COLORS = [
  "bg-rose-100",
  "bg-amber-100",
  "bg-emerald-100",
  "bg-sky-100",
  "bg-indigo-100",
  "bg-purple-100",
  "bg-orange-100",
  "bg-teal-100"
];

function generateLevelCards(age, level, customCards = []) {
  const baseList = LEXICON[age] || LEXICON["3-5"];
  const matchingCustom = customCards.filter((c) => c.age === age && (!c.level || Number(c.level) === Number(level)));
  const result = [...matchingCustom];

  const needed = Math.max(0, CARDS_PER_LEVEL - result.length);
  for (let i = 0; i < needed; i++) {
    const base = baseList[(i + (level - 1) * 7) % baseList.length];
    const modIndex = Math.floor((i + level - 1) / baseList.length) % LEVEL_MODIFIERS.length;
    const mod = LEVEL_MODIFIERS[modIndex];
    const isPhrase = base.en.includes("?") || base.en.split(" ").length >= 3;
    const enText = isPhrase || level === 1 && i < baseList.length
      ? base.en
      : `${mod.prefixEn}${base.en}`;
    const trText = isPhrase || level === 1 && i < baseList.length
      ? base.tr
      : `${mod.prefixTr}${base.tr}`;

    result.push({
      id: `lvl_${age}_${level}_${i + 1}`,
      age,
      level,
      category: base.category,
      emoji: base.emoji,
      en: enText,
      tr: trText,
      sentence: isPhrase
        ? base.en
        : age === "0-2"
        ? `${enText}!`
        : `Look! This is ${enText.toLowerCase()}.`,
      color: CARD_COLORS[(i + level) % CARD_COLORS.length]
    });
  }
  return result;
}

export default function App() {
  const [hasEntered, setHasEntered] = useState(() => {
    try {
      return localStorage.getItem("minikdil_entered") === "1";
    } catch {
      return false;
    }
  });

  const [isMember, setIsMember] = useState(() => {
    try {
      return localStorage.getItem("minikdil_is_member") === "1";
    } catch {
      return false;
    }
  });

  const [authMode, setAuthMode] = useState("register");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regParentNote, setRegParentNote] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState("");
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

  // Her yaş grubu için açık/kalınan seviye haritası: { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 }
  const [progressByAge, setProgressByAge] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_progress");
      return saved ? JSON.parse(saved) : { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 };
    } catch {
      return { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 };
    }
  });

  const [activeLevel, setActiveLevel] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [activeTab, setActiveTab] = useState("cards");

  const [customCards, setCustomCards] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_custom_cards");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [learnedCardIds, setLearnedCardIds] = useState(() => {
    try {
      const saved = localStorage.getItem("minikdil_learned");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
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
      return localStorage.getItem("minikdil_child") || "Misafir Kaşif";
    } catch {
      return "Misafir Kaşif";
    }
  });

  const [userEmail, setUserEmail] = useState(() => {
    try {
      return localStorage.getItem("minikdil_email") || "";
    } catch {
      return "";
    }
  });

  const [activeCard, setActiveCard] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState("");
  const [newCard, setNewCard] = useState({
    age: "0-2",
    level: 1,
    category: "Hayvanlar",
    emoji: "🦁",
    en: "",
    tr: "",
    sentence: "",
    color: "bg-amber-100"
  });

  // Seviye Sınavı / Oyunu State (12 rastgele soru, en az %75 = 9 doğru)
  const QUIZ_LENGTH = 12;
  const [quizPool, setQuizPool] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizQuestion, setQuizQuestion] = useState(null);
  const [quizOptions, setQuizOptions] = useState([]);
  const [quizAnswerState, setQuizAnswerState] = useState(null); // null | correct | wrong
  const [quizFinished, setQuizFinished] = useState(false);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(""), 2200);
  };

  // Seçili yaş grubu değiştiğinde kullanıcının kaldığı seviyeye otomatik geç
  useEffect(() => {
    const savedLvl = Math.min(TOTAL_LEVELS, Math.max(1, Number(progressByAge[selectedAge] || 1)));
    setActiveLevel(savedLvl);
    setSelectedCategory("Tümü");
    setActiveCard(null);
  }, [selectedAge]);

  useEffect(() => {
    try {
      localStorage.setItem("minikdil_entered", hasEntered ? "1" : "0");
      localStorage.setItem("minikdil_is_member", isMember ? "1" : "0");
      localStorage.setItem("minikdil_profiles", JSON.stringify(profiles));
      localStorage.setItem("minikdil_age", selectedAge);
      localStorage.setItem("minikdil_progress", JSON.stringify(progressByAge));
      localStorage.setItem("minikdil_custom_cards", JSON.stringify(customCards));
      localStorage.setItem("minikdil_learned", JSON.stringify(learnedCardIds));
      localStorage.setItem("minikdil_stars", String(stars));
      localStorage.setItem("minikdil_favs", JSON.stringify(favorites));
      localStorage.setItem("minikdil_child", childName);
      localStorage.setItem("minikdil_email", userEmail);
    } catch {}
  }, [
    hasEntered, isMember, profiles, selectedAge, progressByAge,
    customCards, learnedCardIds, stars, favorites, childName, userEmail
  ]);

  // Aktif profilin ilerlemesini profiles listesinde de güncel tut
  useEffect(() => {
    if (!isMember || !childName) return;
    setProfiles((prev) =>
      prev.map((p) =>
        p.name.toLowerCase() === childName.toLowerCase()
          ? { ...p, age: selectedAge, progressByAge, stars, email: userEmail || p.email }
          : p
      )
    );
  }, [progressByAge, stars, selectedAge, isMember, childName, userEmail]);

  useEffect(() => {
    if (!db) return;

    const cardsRef = ref(db, "minikdil/custom_cards");
    const unsubCards = onValue(cardsRef, (snap) => {
      const data = snap.val();
      if (data && typeof data === "object") {
        setCustomCards(Object.values(data));
      }
    });

    const userKey = (userEmail || childName || "guest")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_");

    const presenceRef = ref(db, `minikdil/users/${userKey}`);
    update(presenceRef, {
      id: userKey,
      name: childName,
      email: userEmail || "",
      isMember,
      age: selectedAge,
      currentLevel: progressByAge[selectedAge] || 1,
      progressByAge,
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
  }, [selectedAge, stars, childName, userEmail, isMember, progressByAge]);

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
    const cleanName = regName.trim();
    const cleanEmail = regEmail.trim().toLowerCase();

    if (!cleanName) {
      showToast("Lütfen çocuk / öğrenci adını girin");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      showToast("Lütfen geçerli bir e-posta adresi girin");
      return;
    }

    const initialProgress = { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 };
    const newProfile = {
      id: "p_" + Date.now(),
      name: cleanName,
      email: cleanEmail,
      age: selectedAge,
      parentNote: regParentNote.trim(),
      progressByAge: initialProgress,
      stars: 0,
      createdAt: Date.now()
    };

    setChildName(cleanName);
    setUserEmail(cleanEmail);
    setIsMember(true);
    setProgressByAge(initialProgress);
    setActiveLevel(1);
    setProfiles((prev) => [
      newProfile,
      ...prev.filter((p) => p.email !== cleanEmail && p.name.toLowerCase() !== cleanName.toLowerCase())
    ].slice(0, 12));

    if (db) {
      const dbKey = cleanEmail.replace(/[^a-z0-9]/g, "_");
      set(ref(db, `minikdil/profiles/${dbKey}`), newProfile);
    }

    setHasEntered(true);
    setActiveTab("cards");
    speakText(`Welcome ${cleanName}!`, 0.95, "en-US");
    showToast(`Hoş geldin ${cleanName}! Üye kartları açıldı.`);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const trimmed = loginIdentifier.trim();

    if (trimmed.toUpperCase() === "FD" && loginAdminPass === ADMIN_PASS) {
      setChildName("FD");
      setIsMember(true);
      setIsAdmin(true);
      setHasEntered(true);
      setActiveTab("admin");
      showToast("FD Yönetici girişi yapıldı");
      return;
    }

    if (!trimmed) {
      showToast("Lütfen ad veya e-posta girin");
      return;
    }

    const found = profiles.find(
      (p) =>
        p.name.toLowerCase() === trimmed.toLowerCase() ||
        (p.email && p.email.toLowerCase() === trimmed.toLowerCase())
    );

    if (found) {
      const restoredProgress = found.progressByAge || { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 };
      const restoredAge = found.age || selectedAge;
      const resumeLevel = restoredProgress[restoredAge] || 1;

      setChildName(found.name);
      setUserEmail(found.email || "");
      setIsMember(true);
      setSelectedAge(restoredAge);
      setProgressByAge(restoredProgress);
      setActiveLevel(resumeLevel);
      if (typeof found.stars === "number") setStars(found.stars);
      setHasEntered(true);
      setActiveTab("cards");
      speakText(`Welcome back ${found.name}!`, 0.95, "en-US");
      showToast(`Hoş geldin ${found.name}! Seviye ${resumeLevel}'den devam ediyorsun.`);
      return;
    }

    showToast("Kayıt bulunamadı; Yeni Profil Kaydı sekmesinden üye olabilirsiniz.");
  };

  const handleQuickProfileSelect = (prof) => {
    const restoredProgress = prof.progressByAge || { "0-2": 1, "3-5": 1, "6-8": 1, "9-12": 1 };
    const restoredAge = prof.age || "0-2";
    const resumeLevel = restoredProgress[restoredAge] || 1;

    setChildName(prof.name);
    setUserEmail(prof.email || "");
    setIsMember(true);
    setSelectedAge(restoredAge);
    setProgressByAge(restoredProgress);
    setActiveLevel(resumeLevel);
    if (typeof prof.stars === "number") setStars(prof.stars);
    setHasEntered(true);
    setActiveTab("cards");
    speakText(`Welcome ${prof.name}!`, 0.95, "en-US");
    showToast(`${prof.name} • Seviye ${resumeLevel}'den devam ediliyor`);
  };

  const handleGuestExplore = () => {
    setChildName("Misafir");
    setUserEmail("");
    setIsMember(false);
    setActiveLevel(1);
    setHasEntered(true);
    setActiveTab("cards");
    showToast("Misafir modunda örnek kartlar gösteriliyor");
  };

  // Misafirler için örnek kartlar, üyeler için 100 seviyelik x 100 kartlık havuz
  const currentLevelCards = useMemo(() => {
    if (!isMember) {
      return GUEST_CARDS.filter((c) => c.age === selectedAge);
    }
    return generateLevelCards(selectedAge, activeLevel, customCards);
  }, [isMember, selectedAge, activeLevel, customCards]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(currentLevelCards.map((c) => c.category)));
    return ["Tümü", ...cats];
  }, [currentLevelCards]);

  const visibleCards = useMemo(() => {
    if (activeTab === "favorites") {
      return currentLevelCards.filter((c) => favorites.includes(c.id));
    }
    if (selectedCategory === "Tümü") return currentLevelCards;
    return currentLevelCards.filter((c) => c.category === selectedCategory);
  }, [currentLevelCards, favorites, selectedCategory, activeTab]);

  const learnedInThisLevel = useMemo(() => {
    const idSet = new Set(learnedCardIds);
    return currentLevelCards.filter((c) => idSet.has(c.id));
  }, [currentLevelCards, learnedCardIds]);

  const handleCardTap = (card, slow = false) => {
    setActiveCard(card);
    speakText(card.en, slow ? 0.65 : 0.95, "en-US");
    setStars((prev) => prev + 1);
    if (!learnedCardIds.includes(card.id)) {
      setLearnedCardIds((prev) => [...prev, card.id]);
    }
    showToast(`+1 Yıldız! "${card.en}" (${card.tr})`);
  };

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Öğrenilen kelimelerden rastgele oyun başlatma
  const startLevelQuiz = () => {
    const sourceCards = learnedInThisLevel.length >= 4 ? learnedInThisLevel : currentLevelCards;
    if (sourceCards.length < 2) return;

    const shuffled = [...sourceCards].sort(() => Math.random() - 0.5);
    const selectedQuestions = shuffled.slice(0, Math.min(QUIZ_LENGTH, shuffled.length));

    setQuizPool(selectedQuestions);
    setQuizIndex(0);
    setQuizCorrectCount(0);
    setQuizFinished(false);
    setQuizAnswerState(null);
    prepareQuestion(selectedQuestions[0], sourceCards);
  };

  const prepareQuestion = (target, allSource) => {
    if (!target) return;
    const others = allSource.filter((item) => item.id !== target.id);
    const distractors = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...distractors].sort(() => Math.random() - 0.5);
    setQuizQuestion(target);
    setQuizOptions(opts);
    setQuizAnswerState(null);
    setTimeout(() => speakText(target.en, 0.85, "en-US"), 200);
  };

  useEffect(() => {
    if (hasEntered && activeTab === "game") {
      startLevelQuiz();
    }
  }, [hasEntered, activeTab, selectedAge, activeLevel, isMember]);

  const handleQuizChoice = (option) => {
    if (!quizQuestion || quizAnswerState || quizFinished) return;

    const isRight = option.id === quizQuestion.id;
    const nextCorrect = isRight ? quizCorrectCount + 1 : quizCorrectCount;

    if (isRight) {
      setQuizCorrectCount(nextCorrect);
      setQuizAnswerState("correct");
      setStars((prev) => prev + 3);
      speakText("Great job!", 1.0, "en-US");
    } else {
      setQuizAnswerState("wrong");
      speakText(quizQuestion.en, 0.75, "en-US");
    }

    setTimeout(() => {
      const nextIdx = quizIndex + 1;
      if (nextIdx >= quizPool.length) {
        setQuizFinished(true);
        const ratio = nextCorrect / quizPool.length;
        if (isMember && ratio >= PASS_THRESHOLD) {
          const unlocked = Math.max(progressByAge[selectedAge] || 1, Math.min(TOTAL_LEVELS, activeLevel + 1));
          setProgressByAge((prev) => ({
            ...prev,
            [selectedAge]: unlocked
          }));
        }
      } else {
        setQuizIndex(nextIdx);
        const sourceCards = learnedInThisLevel.length >= 4 ? learnedInThisLevel : currentLevelCards;
        prepareQuestion(quizPool[nextIdx], sourceCards);
      }
    }, 950);
  };

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.en.trim() || !newCard.tr.trim()) return;
    const item = {
      id: "c_" + Date.now(),
      age: newCard.age,
      level: Number(newCard.level) || 1,
      category: newCard.category.trim() || "Genel",
      emoji: newCard.emoji.trim() || "⭐",
      en: newCard.en.trim(),
      tr: newCard.tr.trim(),
      sentence: newCard.sentence.trim() || `This is ${newCard.en.trim().toLowerCase()}.`,
      color: newCard.color || "bg-indigo-100"
    };
    setCustomCards((prev) => [item, ...prev]);
    if (db) {
      set(ref(db, `minikdil/custom_cards/${item.id}`), item);
    }
    setNewCard({ ...newCard, en: "", tr: "", sentence: "" });
    showToast("Özel kart eklendi ve yayınlandı!");
  };

  const handleDeleteCard = (id) => {
    setCustomCards((prev) => prev.filter((c) => c.id !== id));
    if (db) {
      remove(ref(db, `minikdil/custom_cards/${id}`));
    }
  };

  const currentAgeObj = AGE_GROUPS.find((g) => g.id === selectedAge) || AGE_GROUPS[0];
  const maxUnlockedLevel = progressByAge[selectedAge] || 1;
  const quizScoreRatio = quizPool.length > 0 ? quizCorrectCount / quizPool.length : 0;
  const quizPassed = quizScoreRatio >= PASS_THRESHOLD;

  if (!hasEntered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500 flex items-center justify-center p-4 text-slate-800">
        {feedback && (
          <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-950 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl">
            {feedback}
          </div>
        )}

        <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/60 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-purple-900 text-white p-6 relative">
            <div className="flex items-center">
              <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                0–12 YAŞ GÖRSEL & SESLİ İNGİLİZCE
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black tracking-tight">MinikDil</h1>
                <p className="text-xs text-indigo-100/90 mt-1 leading-relaxed">
                  Her yaş grubunda 100 seviye ve seviye başı 100 görsel kart ile adım adım İngilizce öğrenimi.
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

            <div className="grid grid-cols-3 gap-2 mt-5 text-center">
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-amber-300">100 Seviye</div>
                <div className="text-[10px] text-indigo-100">Seviye Başı 100 Kart</div>
              </div>
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-emerald-300">%75 Başarı</div>
                <div className="text-[10px] text-indigo-100">Oyunla Seviye Atla</div>
              </div>
              <div className="bg-white/10 rounded-2xl py-2 px-1.5">
                <div className="text-xs font-extrabold text-pink-300">Kaldığın Yer</div>
                <div className="text-[10px] text-indigo-100">Otomatik Kayıt</div>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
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
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-2.5 text-sm bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    E-Posta (Mail) Adresi
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="ornek@mail.com"
                      className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl pl-10 pr-4 py-2.5 text-sm bg-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Ebeveyn Notu / Hedef (İsteğe Bağlı)
                  </label>
                  <input
                    type="text"
                    value={regParentNote}
                    onChange={(e) => setRegParentNote(e.target.value)}
                    placeholder="Örn: Günde 10 dakika kelime pratiği"
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-2.5 text-xs bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg flex items-center justify-center gap-2 transition active:scale-[0.99]"
                >
                  <Play className="w-4 h-4 fill-white" /> Üye Ol ve 10.000 Kartı Aç
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Profil Adı, E-Posta veya Yönetici Adı
                  </label>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="İsim, e-posta veya FD"
                    className="w-full border border-slate-300 focus:border-indigo-500 focus:outline-none rounded-2xl px-4 py-3 text-sm bg-white"
                  />
                </div>

                {loginIdentifier.trim().toUpperCase() === "FD" && (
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
                  Kaldığım Seviyeden Devam Et <ArrowRight className="w-4 h-4" />
                </button>

                {profiles.length > 0 && (
                  <div className="pt-1">
                    <div className="text-[11px] font-bold text-slate-500 mb-1.5">Kayıtlı Profiller (Tek Tıkla Devam):</div>
                    <div className="flex flex-wrap gap-1.5">
                      {profiles.map((prof) => {
                        const lvl = (prof.progressByAge && prof.progressByAge[prof.age || "0-2"]) || 1;
                        return (
                          <button
                            key={prof.id}
                            type="button"
                            onClick={() => handleQuickProfileSelect(prof)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 flex items-center gap-1"
                          >
                            <Award className="w-3.5 h-3.5" /> {prof.name} • Sv.{lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </form>
            )}

            <button
              type="button"
              onClick={handleGuestExplore}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 py-1.5 border-t border-slate-100"
            >
              Kayıt olmadan örnek kartları hemen incele →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-amber-50 text-slate-800 pb-24">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${currentAgeObj.color} flex items-center justify-center text-white shadow`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-lg leading-tight text-slate-900">MinikDil</h1>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isMember ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                  {isMember ? `Üye • Sv.${activeLevel}/100` : "Misafir Örnek"}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate max-w-[190px]">
                {childName} • {currentAgeObj.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2.5 py-1.5 rounded-full font-bold text-xs border border-amber-200">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{stars}</span>
            </div>
            <button
              onClick={() => setHasEntered(false)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Giriş / Kayıt Ekranı"
            >
              <LogIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab(activeTab === "admin" ? "cards" : "admin")}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="FD Yönetim"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* YAŞ GRUBU SEÇİCİ */}
        <div className="max-w-xl mx-auto mt-2.5 grid grid-cols-4 gap-1.5">
          {AGE_GROUPS.map((group) => {
            const Icon = group.icon;
            const active = selectedAge === group.id;
            const groupLvl = progressByAge[group.id] || 1;
            return (
              <button
                key={group.id}
                onClick={() => {
                  setSelectedAge(group.id);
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
                  {isMember ? `Seviye ${groupLvl}` : group.badge}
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
        {/* MİSAFİR UYARI & ÜYELİK ÇAĞRISI BANNERI */}
        {!isMember && activeTab !== "admin" && (
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl p-4 mb-4 shadow-sm flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold">Misafir Önizleme Modu ({currentLevelCards.length} Örnek Kart)</div>
              <p className="text-[11px] text-indigo-100 mt-0.5">
                Ücretsiz üye olarak her yaş grubunda <b>100 seviye ve 10.000 kartın</b> tamamını açabilir, kaldığın seviyeyi kaydedebilirsin.
              </p>
            </div>
            <button
              onClick={() => {
                setAuthMode("register");
                setHasEntered(false);
              }}
              className="shrink-0 bg-white text-indigo-700 font-extrabold text-xs px-3.5 py-2 rounded-2xl shadow"
            >
              Üye Ol
            </button>
          </div>
        )}

        {/* SEVİYE ÇUBUĞU (ÜYELER İÇİN 1-100 SEVİYE) */}
        {isMember && activeTab !== "admin" && (
          <div className="bg-white rounded-3xl p-3.5 mb-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-extrabold text-slate-800">
                  Seviye {activeLevel} / {TOTAL_LEVELS}
                </span>
                <span className="text-[11px] text-slate-500">
                  ({learnedInThisLevel.length}/{currentLevelCards.length} kart incelendi)
                </span>
              </div>
              <button
                onClick={() => setActiveTab("game")}
                className="text-[11px] font-extrabold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full hover:bg-amber-200"
              >
                %75 Sınavla Seviye Atla →
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {Array.from({ length: TOTAL_LEVELS }, (_, idx) => idx + 1).map((lvl) => {
                const unlocked = lvl <= maxUnlockedLevel;
                const isCurrent = lvl === activeLevel;
                return (
                  <button
                    key={lvl}
                    onClick={() => {
                      if (!unlocked) {
                        showToast(`Seviye ${lvl} kilitli! Önce Seviye ${maxUnlockedLevel} oyununda %75 başarı sağla.`);
                        return;
                      }
                      setActiveLevel(lvl);
                      setActiveCard(null);
                    }}
                    className={`shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition ${
                      isCurrent
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : unlocked
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    {unlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(activeTab === "cards" || activeTab === "favorites") && (
          <>
            <div className={`rounded-3xl p-4 mb-4 border ${currentAgeObj.bgLight}`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-sm">
                    {currentAgeObj.title} {isMember ? `• Seviye ${activeLevel}` : "• Örnek Kartlar"}
                  </div>
                  <div className="text-xs opacity-85 mt-0.5">
                    {selectedAge === "0-2"
                      ? "Büyük resimlere dokun, kelimeyi dinle. Ardından Sesli Oyun'da %75 bilerek sonraki seviyeye geç!"
                      : "Kartları dinleyerek öğren; Sesli Oyun sekmesinde öğrenilen kelimelerden %75 doğru yap ve seviye atla."}
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 shrink-0">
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
                <p className="text-xs text-slate-500 mt-1">Başka bir kategori veya seviye seçebilirsin.</p>
              </div>
            ) : (
              <div className={`grid gap-3 ${selectedAge === "0-2" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
                {visibleCards.map((card) => {
                  const isFav = favorites.includes(card.id);
                  const isLearned = learnedCardIds.includes(card.id);
                  return (
                    <div
                      key={card.id}
                      onClick={() => handleCardTap(card, selectedAge === "0-2")}
                      className={`relative rounded-3xl p-4 border shadow-sm cursor-pointer transition hover:-translate-y-0.5 active:scale-95 ${card.color} ${
                        isLearned ? "border-emerald-400" : "border-white"
                      }`}
                    >
                      <button
                        onClick={(e) => toggleFavorite(e, card.id)}
                        className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 text-rose-500"
                        title="Favori"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? "fill-rose-500" : ""}`} />
                      </button>

                      <div className="flex items-center gap-1 text-[11px] font-bold text-slate-600/85 mb-1 pr-7 truncate">
                        {isLearned && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        <span className="truncate">{card.category}</span>
                      </div>

                      <div className={selectedAge === "0-2" ? "text-6xl text-center my-3" : "text-4xl text-center my-2"}>
                        {card.emoji}
                      </div>
                      <div className="text-center font-extrabold text-slate-900 text-sm leading-snug">{card.en}</div>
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

        {/* SEVİYE ATLAMA OYUNU (%75 BARAJLI) */}
        {activeTab === "game" && (
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">
                  Seviye {activeLevel} Kelime Oyunu
                </h2>
                <p className="text-xs text-slate-500">
                  {learnedInThisLevel.length >= 4
                    ? `Öğrendiğin ${learnedInThisLevel.length} kelimeden rastgele sorular • Baraj: %75`
                    : `Seviye kelimelerinden rastgele sorular • Baraj: %75`}
                </p>
              </div>
              <button
                onClick={startLevelQuiz}
                className="flex items-center gap-1 text-xs font-bold bg-slate-100 px-3 py-2 rounded-xl text-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
              </button>
            </div>

            {!quizFinished && quizQuestion && (
              <>
                {/* İlerleme Çubuğu */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>Soru {quizIndex + 1} / {quizPool.length}</span>
                    <span className="text-emerald-600">Doğru: {quizCorrectCount}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all"
                      style={{ width: `${((quizIndex + 1) / quizPool.length) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-center mb-4">
                  <p className="text-xs font-bold text-indigo-600 mb-2">Duyduğun kelimeye karşılık gelen kartı seç:</p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => speakText(quizQuestion.en, 0.9, "en-US")}
                      className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm shadow"
                    >
                      <Volume2 className="w-4 h-4" /> Sesi Dinle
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
                      onClick={() => handleQuizChoice(opt)}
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

                {quizAnswerState === "correct" && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-2xl font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" /> Harika! Doğru cevap (+3 Yıldız)
                  </div>
                )}

                {quizAnswerState === "wrong" && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-2xl font-bold text-sm">
                    <XCircle className="w-5 h-5" /> Yanlış seçim, sıradaki soruya geçiliyor...
                  </div>
                )}
              </>
            )}

            {quizFinished && (
              <div className="text-center py-4 space-y-4">
                <div className={`w-16 h-16 rounded-3xl mx-auto flex items-center justify-center ${quizPassed ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
                  {quizPassed ? <Trophy className="w-8 h-8" /> : <RotateCcw className="w-8 h-8" />}
                </div>

                <div>
                  <div className="text-2xl font-black text-slate-900">
                    Başarı Oranı: %{Math.round(quizScoreRatio * 100)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {quizPool.length} sorudan <b>{quizCorrectCount}</b> tanesini doğru bildin (Geçme barajı: %75)
                  </p>
                </div>

                {quizPassed ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-800 text-xs font-bold">
                    {isMember
                      ? activeLevel < TOTAL_LEVELS
                        ? `Tebrikler! Seviye ${activeLevel + 1} kilidi açıldı!`
                        : "Tebrikler! Bu yaş grubundaki tüm 100 seviyeyi tamamladın!"
                      : "Tebrikler! %75 barajını geçtin. 100 seviyeye devam etmek için ücretsiz üye olabilirsin."}
                  </div>
                ) : (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-800 text-xs font-bold">
                    Sonraki seviyeye geçmek için en az %75 doğru gerekiyor. Kartları tekrar dinleyip yeniden deneyebilirsin.
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <button
                    onClick={startLevelQuiz}
                    className="px-4 py-3 rounded-2xl bg-slate-100 text-slate-800 font-extrabold text-xs"
                  >
                    Oyunu Tekrar Oyna
                  </button>
                  {quizPassed && isMember && activeLevel < TOTAL_LEVELS && (
                    <button
                      onClick={() => {
                        const nextLvl = activeLevel + 1;
                        setActiveLevel(nextLvl);
                        setActiveTab("cards");
                      }}
                      className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-extrabold text-xs shadow"
                    >
                      Seviye {activeLevel + 1} Kartlarına Geç →
                    </button>
                  )}
                  {!isMember && (
                    <button
                      onClick={() => {
                        setAuthMode("register");
                        setHasEntered(false);
                      }}
                      className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-extrabold text-xs shadow"
                    >
                      Üye Ol ve 100 Seviyeyi Aç
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* YÖNETİM PANELİ (FD) */}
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
                    <p className="text-xs text-slate-500">Özel kart ekleme & 24 saatlik üye/seviye takibi</p>
                  </div>
                  <button
                    onClick={() => setIsAdmin(false)}
                    className="flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Çıkış
                  </button>
                </div>

                <form onSubmit={handleAddCard} className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-200">
                  <div className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" /> Seviyeye Özel Kart Ekle
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <select
                      value={newCard.age}
                      onChange={(e) => setNewCard({ ...newCard, age: e.target.value })}
                      className="border border-slate-300 rounded-xl px-2 py-2 text-xs bg-white"
                    >
                      <option value="0-2">0-2 Yaş</option>
                      <option value="3-5">3-5 Yaş</option>
                      <option value="6-8">6-8 Yaş</option>
                      <option value="9-12">9-12 Yaş</option>
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={newCard.level}
                      onChange={(e) => setNewCard({ ...newCard, level: e.target.value })}
                      placeholder="Sv."
                      className="border border-slate-300 rounded-xl px-2 py-2 text-xs bg-white text-center"
                    />
                    <input
                      type="text"
                      value={newCard.category}
                      onChange={(e) => setNewCard({ ...newCard, category: e.target.value })}
                      placeholder="Kategori"
                      className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={newCard.emoji}
                      onChange={(e) => setNewCard({ ...newCard, emoji: e.target.value })}
                      placeholder="Emoji"
                      className="border border-slate-300 rounded-xl px-2 py-2 text-xs bg-white text-center"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newCard.en}
                      onChange={(e) => setNewCard({ ...newCard, en: e.target.value })}
                      placeholder="İngilizce (örn: Tiger)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                      required
                    />
                    <input
                      type="text"
                      value={newCard.tr}
                      onChange={(e) => setNewCard({ ...newCard, tr: e.target.value })}
                      placeholder="Türkçe (örn: Kaplan)"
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
                    <Users className="w-4 h-4 text-emerald-600" /> Son 24 Saat Aktif Kullanıcılar ({onlineUsers.length})
                  </div>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {onlineUsers.length === 0 ? (
                      <p className="text-xs text-slate-400">Aktif kullanıcı verisi bekleniyor.</p>
                    ) : (
                      onlineUsers.map((u) => (
                        <div key={u.id} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                          <div>
                            <div className="font-bold text-slate-700">
                              {u.name || "Kullanıcı"} • {u.age} (Sv.{u.currentLevel || 1})
                            </div>
                            {u.email && <div className="text-[10px] text-slate-400">{u.email}</div>}
                          </div>
                          <span className="font-semibold text-amber-600">⭐ {u.stars || 0}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {customCards.length > 0 && (
                  <div>
                    <div className="font-bold text-sm text-slate-800 mb-2">Eklenen Özel Kartlar ({customCards.length})</div>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {customCards.map((c) => (
                        <div key={c.id} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                          <span>{c.emoji} <b>{c.en}</b> — {c.tr} <span className="text-slate-400">({c.age} • Sv.{c.level || 1})</span></span>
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
                )}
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
