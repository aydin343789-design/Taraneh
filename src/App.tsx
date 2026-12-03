import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  Music,
  FileText,
  User,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  Globe,
  PlusCircle,
  RefreshCw,
  Download,
  Key,
  Cpu,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
  Mic,
  Flame,
  Radio,
  Disc,
  Heart,
  Shield,
  Compass,
  Coffee,
  Layers,
  Gauge,
  History,
  Bookmark,
  Eye,
  CheckCheck,
  Edit3,
  Wand2,
  Save,
  Award,
  BookOpen,
  Search,
  Zap,
  Cloud,
  Guitar,
  Sliders,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Feather
} from 'lucide-react';
import { SongGenerationResult, SongQualityAudit } from '../server';
import { PERSIAN_SONGBOOK, SongbookEntry } from './data/persianSongbook';
import { LITERARY_WORKS, LiteraryWorkEntry } from './data/persianLiteraryDb';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  timestamp: string;
  text?: string;
  songResult?: SongGenerationResult;
  source?: string;
  warning?: string;
  error?: string;
  failedProvider?: string;
}

interface ChatSession {
  id: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface SavedSong {
  id: string;
  title: string;
  songResult: SongGenerationResult;
  savedAt: string;
  source?: string;
  actionTrigger?: 'copy_lyrics' | 'copy_prompt' | 'download' | 'manual';
}


const STORAGE_KEY = 'chakameh_chatbot_sessions_v6';
const SAVED_SONGS_KEY = 'chakameh_saved_library_songs_v1';




// 1. DIVERSE GENRES & STYLES (تنوع گسترده در ۲۶ سبک بدون تکرار)
export const GENRE_OPTIONS = [
  {
    id: 'rap_boombap',
    label: 'رپ بوم‌بپ کلاسیک ۹۰s (90s Boom Bap)',
    short: 'رپ بوم‌بپ ۹۰s',
    desc: 'بیت بوم‌بپ طلایی، سمپل وینیل، پیانو Rhodes، ساب‌بیس گرم و فلو داستانی عمیق',
    icon: Mic,
    color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/40',
  },
  {
    id: 'trap_drill',
    label: 'ترپ و دریل دارک مدرن (Dark Trap & Drill)',
    short: 'ترپ و دریل دارک',
    desc: 'دریل بریتانیایی/ایرانی با های‌هت‌های تریپلت، اسلاید ۸۰۸، گیتار دارک و فلو تند',
    icon: Flame,
    color: 'from-red-500/20 to-rose-500/20 text-rose-400 border-rose-500/40',
  },
  {
    id: 'melodic_cloud_rap',
    label: 'رپ ملودیک و کلاود (Melodic Cloud Rap)',
    short: 'رپ ملودیک و کلاود',
    desc: 'آرپژ گیتار نایلون، سینت‌های پد ابری، اتوتیون عاطفی و هوک دلنشین',
    icon: Heart,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/40',
  },
  {
    id: 'oriental_fusion_rap',
    label: 'رپ فیوژن شرقی با ساز سنتی (Oriental Fusion Rap)',
    short: 'رپ فیوژن با سه‌تار و تار',
    desc: 'تلفیق سه‌تار، تار و کمانچه اصیل ایرانی با درامز سنگین هیپ‌هاپ و بیس حجیم',
    icon: Sparkles,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/40',
  },
  {
    id: 'hardcore_rap',
    label: 'رپ هاردکور خیابانی و اعتراضی (Hardcore Street Rap)',
    short: 'رپ هاردکور خیابانی',
    desc: 'بیس فوق‌سنگین دیستورت، انرژی اعتراضی انفجاری، ریف‌های الکتریک و دلیوری تند',
    icon: Flame,
    color: 'from-orange-600/20 to-red-600/20 text-orange-400 border-orange-500/40',
  },
  {
    id: 'g_funk_rap',
    label: 'رپ جی‌فانک و وست‌کوست (West Coast G-Funk)',
    short: 'جی‌فانک و وست‌کوست',
    desc: 'سینت لید جیغی Moog، بیس گانگستری نرم و رقصان، کِلَپ و هوک خاطره‌انگیز',
    icon: Radio,
    color: 'from-yellow-500/20 to-amber-500/20 text-yellow-400 border-yellow-500/40',
  },
  {
    id: 'lofi_jazz_rap',
    label: 'رپ لو-فای و جز-هاپ (Lo-Fi Jazz Rap)',
    short: 'لو-فای و جز-هاپ',
    desc: 'پیانو جَز ملو، ریتم سوئینگ شبانه، کنترباس آکوستیک، باران و خش خش وینیل',
    icon: Coffee,
    color: 'from-amber-600/20 to-stone-600/20 text-amber-300 border-amber-600/40',
  },
  {
    id: 'pop',
    label: 'پاپ مدرن و رادیویی (Modern Pop)',
    short: 'پاپ مدرن',
    desc: 'ملودی‌های جذاب، هوک گیرا، درامز مدرن و پروداکشن پولیش‌شده تجاری',
    icon: Radio,
    color: 'from-pink-500/20 to-purple-500/20 text-pink-400 border-pink-500/40',
  },
  {
    id: 'pop_golden_era',
    label: 'پاپ طلایی دهه ۵۰ و ۶۰ (Golden Era Persian Pop)',
    short: 'پاپ کلاسیک ارکسترال',
    desc: 'مکتب واروژان و بابک بیات، ارکستر زهی بزرگ، پیانو آکوستیک، گیتار نایلون و هارمونی‌های عمیق',
    icon: Disc,
    color: 'from-amber-500/20 to-yellow-600/20 text-amber-300 border-amber-500/40',
  },
  {
    id: 'indie_dream_pop',
    label: 'ایندی پاپ و دریم پاپ رویایی (Indie & Dream Pop)',
    short: 'ایندی و دریم پاپ',
    desc: 'فضای رویاگونه، ریورب‌های شناور، گیتار کورس‌دار، سینت پد اثیری و خوانش زمزمه‌وار',
    icon: Sparkles,
    color: 'from-teal-500/20 to-cyan-500/20 text-teal-300 border-teal-500/40',
  },
  {
    id: 'sonati',
    label: 'سنتی و دستگاهی اصیل (Traditional Sonati)',
    short: 'سنتی اصیل',
    desc: 'دستگاه‌های شور، همایون، اصفهان با تار، سه‌تار، نی، تنبک و تحریرهای چپ‌کوک',
    icon: Sparkles,
    color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/40',
  },
  {
    id: 'mystic_sufi',
    label: 'تصنیف و سماع عرفانی صوفیانه (Mystic Sufi & Sama)',
    short: 'عرفانی و سماع',
    desc: 'دف‌های رعدآسا، تنبور و سه‌تار شورانگیز، ذکر و خلسه روحانی مولانا و عطار',
    icon: Flame,
    color: 'from-amber-600/20 to-yellow-500/20 text-yellow-300 border-yellow-500/40',
  },
  {
    id: 'rock',
    label: 'راک کلاسیک و آلترناتیو (Alternative Rock & Indie)',
    short: 'راک و آلترناتیو',
    desc: 'گیتار الکتریک اوردرایو، بیس درایوینگ، درامز زنده، سولو احساسی و آواز طغیانگر',
    icon: Disc,
    color: 'from-red-600/20 to-purple-600/20 text-red-400 border-red-500/40',
  },
  {
    id: 'metal_hardrock',
    label: 'هارد راک و هوی متال (Hard Rock & Heavy Metal)',
    short: 'هارد راک و متال',
    desc: 'دبل‌بیس درامز سرعتی، ریف‌های دیستورت سنگین، سولوهای شرد و وکال پرخروش',
    icon: Flame,
    color: 'from-zinc-600/20 to-red-900/20 text-red-300 border-red-600/40',
  },
  {
    id: 'prog_rock',
    label: 'پروگرسیو راک مفهومی (Concept Progressive Rock)',
    short: 'پروگرسیو راک',
    desc: 'تغییر کسر میزان، سولوهای فضایی، داستانی چندپرده‌ای و ارنج ارکسترال شبیه پینک فلوید',
    icon: Layers,
    color: 'from-indigo-600/20 to-purple-600/20 text-indigo-300 border-indigo-500/40',
  },
  {
    id: 'electronic',
    label: 'الکترونیک، هاوس و تکنو (EDM & House)',
    short: 'الکترونیک و کلاب',
    desc: 'ملودیک تکنو، پروگرسیو هاوس، بیس پامپینگ، بیلدآپ و دراپ انفجاری',
    icon: Gauge,
    color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/40',
  },
  {
    id: 'synthwave_80s',
    label: 'سینت‌ویو و رترو ۸۰s (Synthwave & Retro 80s)',
    short: 'سینت‌ویو و رترو ۸۰s',
    desc: 'درام ماشین لین‌درام، بیس آرپژیو نئونی، سینت‌های نوستالژیک دهه ۸۰ و رانندگی شبانه',
    icon: Radio,
    color: 'from-fuchsia-600/20 to-pink-500/20 text-fuchsia-300 border-fuchsia-500/40',
  },
  {
    id: 'ambient_chill',
    label: 'امبینت و چیل‌اوت مراقبه‌ای (Ambient & Chillout)',
    short: 'امبینت و مراقبه',
    desc: 'بافت‌های صوتی بیکران، پیانو سلو در باران، دودوک، بدون درامز سنگین، آرامش محض',
    icon: Coffee,
    color: 'from-sky-600/20 to-indigo-600/20 text-sky-300 border-sky-500/40',
  },
  {
    id: 'rnb_soul',
    label: 'آر اند بی، نئو سول و فانک (R&B, Neo-Soul & Funk)',
    short: 'آر اند بی و سول',
    desc: 'پیانو الکتریک فندر رودز، ساکسوفون مخملی، بیس گرم، وکال رانز و فضای شبانه',
    icon: Heart,
    color: 'from-violet-500/20 to-indigo-500/20 text-violet-400 border-violet-500/40',
  },
  {
    id: 'jazz_blues',
    label: 'جاز و بلوز شبانه نوآر (Midnight Jazz & Blues)',
    short: 'جاز و بلوز شبانه',
    desc: 'ترومپت میوت‌دار، پیانو جز سوئینگ، کنترباس آکوستیک، گیتار بلوز و حس تنهایی بارانی',
    icon: Coffee,
    color: 'from-amber-700/20 to-yellow-700/20 text-amber-200 border-amber-600/40',
  },
  {
    id: 'epic_orchestral',
    label: 'حماسی و سینمایی سمفونیک (Cinematic Epic)',
    short: 'حماسی و سینمایی',
    desc: 'ارکستر سمفونیک ۹۰ نفره، طبل‌های جنگی، کُرال باشکوه و شیپورهای پیروزی و شکوه تمدن',
    icon: Shield,
    color: 'from-yellow-500/20 to-amber-500/20 text-yellow-400 border-yellow-500/40',
  },
  {
    id: 'dark_cinematic',
    label: 'ساندترک دارک تریلر و تعلیق (Dark Cinematic Thriller)',
    short: 'ساندترک دارک تریلر',
    desc: 'سازهای زهی کشیده دلهره‌آور، براس‌های هولناک Hans Zimmer، تیک‌تاک ساعت و تعلیق',
    icon: Shield,
    color: 'from-stone-600/20 to-zinc-900/40 text-stone-300 border-stone-500/40',
  },
  {
    id: 'bandari_6_8',
    label: 'شاد بندری ۶/۸ و موسیقی جنوب (Bandari 6/8 & Southern Folk)',
    short: 'شاد بندری ۶/۸',
    desc: 'ریتم ۶/۸ رقصان، نی‌انبان بوشهری، دمام و کسر، دست‌افشانی و پایکوبی پرانرژی ساحلی',
    icon: Sparkles,
    color: 'from-emerald-500/20 to-green-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'folk_regional',
    label: 'فولکلور اقوام ایران - کردی، لری، آذری و گیلکی (Regional Folkloric)',
    short: 'فولکلور اقوام ایران',
    desc: 'نغمه‌های کردی پرشور (هلپرکه)، کمانچه لری، سرنا، دایره گیلکی و بالابان آذری',
    icon: Compass,
    color: 'from-green-500/20 to-lime-500/20 text-lime-400 border-lime-500/40',
  },
  {
    id: 'flamenco_latin',
    label: 'فلامنکو و لاتین فیوژن (Flamenco & Latin Fusion)',
    short: 'فلامنکو و لاتین',
    desc: 'گیتار نایلون اسپانیایی، کف زدن‌های ریتمیک (پالماس)، کاخن، آکاردئون و شور کولی‌وار',
    icon: Flame,
    color: 'from-rose-600/20 to-orange-500/20 text-rose-300 border-rose-500/40',
  },
  {
    id: 'fusion',
    label: 'تلفیقی و ورلد فیوژن جهانی (World & Global Fusion)',
    short: 'تلفیقی و ورلد فیوژن',
    desc: 'پیوند سازهای غربی و شرقی، تار الکتریک با درامز و کرال چندزبانه و ریتم مدرن',
    icon: Layers,
    color: 'from-indigo-500/20 to-cyan-500/20 text-indigo-400 border-indigo-500/40',
  },
];

// 2. SONG STRUCTURES (تنوع گسترده در ۲۲ ساختار ترانه‌سرایی)
export const SONG_TYPE_OPTIONS = [
  { id: 'storytelling_epic', label: 'شاهکار روایی داستانی ۴ پرده‌ای (Four-Act Narrative: Prologue, Rising Tension, Climax, Resolution)', short: 'روایی داستانی ۴ پرده‌ای' },
  { id: 'full_song', label: 'ترانه کامل با ورس، کورس و بریج (Full Song: Verse-Chorus-Bridge)', short: 'ترانه کامل استاندارد' },
  { id: 'radio_pop_prechorus', label: 'ساختار پاپ با پری‌کورس و پست‌کورس (Verse-PreChorus-Chorus-PostChorus-Bridge)', short: 'پاپ با پری‌کورس و پست‌کورس' },
  { id: 'rap_storytelling', label: 'رپ داستانی سناریومحور ۳۲ باری (Narrative Storytelling Rap / 32 Bars Cinematic)', short: 'رپ داستانی سناریومحور' },
  { id: 'rap_bars', label: 'تکست رپ چند ورس با هوک و پانچ‌لاین (Rap Bars & Catchy Hook)', short: 'تکست رپ با هوک' },
  { id: 'drill_sliding', label: 'دریل دارک با ساختار دراپ و اینترلود (Dark Drill: Gliding Bass, Triplets & Fast Hook)', short: 'دریل دارک با اسلاید' },
  { id: 'ghazal_tasnif', label: 'تصنیف، غزل و آواز دستگاهی کهن (پیش‌درآمد، درآمد آوازی، تصنیف، فرود)', short: 'تصنیف و آواز دستگاهی' },
  { id: 'chahar_pareh', label: 'چهارپاره نوین ادبی با ترجیع‌بند ملودیک (Modern Persian Chahar-Pareh Cycle)', short: 'چهارپاره نوین ادبی' },
  { id: 'sheer_nou_nimai', label: 'شعر نو نیمایی آهنگین با ریتم آزاد (Nimai Modern Poetry with Free Melodic Cadence)', short: 'شعر نو نیمایی آهنگین' },
  { id: 'ballad_crescendo', label: 'بالاد احساسی با کرشندو و اوج ارکسترال (Cinematic Crescendo Ballad)', short: 'بالاد با کرشندو' },
  { id: 'rock_anthem_solo', label: 'راک آنتم با سولو گیتار الکتریک و اوج حماسی (Rock Anthem with Shredding Guitar Solo)', short: 'راک آنتم با سولو گیتار' },
  { id: 'rnb_slow_jam', label: 'اسلو جم و آر اند بی با آترو و ادلیب (R&B Slow Jam with Vocal Ad-libs & Outro Fade)', short: 'اسلو جم آر اند بی' },
  { id: 'club_dance_drop', label: 'ترک پارتی با بیلدآپ، تنش و دراپ الکترونیک (EDM Build-Up, Tension & Monster Drop)', short: 'پارتی با دراپ' },
  { id: 'party_bandari_6_8', label: 'قطعه شاد پایکوبی ۶/۸ با تکنوازی نی‌انبان و دمام (Festive 6/8 Folkloric Dance with Percussion Solo)', short: 'شاد ۶/۸ پایکوبی نواحی' },
  { id: 'acoustic_unplugged', label: 'آکوستیک آنپلاگد صمیمی گیتار/پیانو با دکلمه (Intimate Acoustic Unplugged & Spoken Word)', short: 'آکوستیک آنپلاگد صمیمی' },
  { id: 'diss_protest', label: 'دیس ترک و تکست اعتراضی طوفانی و رگباری (Fast-Paced Diss Track & Hardcore Flow)', short: 'دیس ترک / اعتراضی' },
  { id: 'aaba_classic', label: 'فرم کلاسیک ترانه‌سرایی AABA (Vintage 32-Bar AABA Form)', short: 'فرم کلاسیک AABA' },
  { id: 'strophic_ballad', label: 'ساختار استروفیک / منظومه روایی بند به بند (Strophic Storytelling Ballad)', short: 'منظومه روایی استروفیک' },
  { id: 'duet_dialogue', label: 'ترانه گفتگومحور دونوازی زن و مرد (Call & Response Duet Dialogue)', short: 'دوئت گفتگومحور زن و مرد' },
  { id: 'anthem_march', label: 'سرود ملی و مارش باشکوه حماسی با کُرال (Grand National Anthem & March)', short: 'سرود ملی و مارش' },
  { id: 'ambient_stream', label: 'قطعه مراقبه‌ای امبینت با جریان شعری سیال (Ambient Stream of Consciousness)', short: 'امبینت جریان سیال' },
  { id: 'short_viral', label: 'ترانه کوتاه ۶۰ ثانیه‌ای با هوک ویرال (Short Viral 60-Second Hook)', short: 'هوک کوتاه ویرال' },
];

// 3. INSTRUMENT OPTIONS (تنوع انواع ساز در ۳۰ ساز ایرانی، کوبه‌ای و غربی)
export interface InstrumentOption {
  id: string;
  name: string;
  category: 'iranian' | 'percussion' | 'western';
  englishTag: string;
  desc?: string;
}

export const INSTRUMENT_OPTIONS: InstrumentOption[] = [
  // سازهای اصیل ایرانی
  { id: 'tar', name: 'تار ایرانی', category: 'iranian', englishTag: 'Persian Concert Tar', desc: 'مضراب‌های شفاف، نغمه‌های شور و اصفهان' },
  { id: 'setar', name: 'سه‌تار صوفیانه', category: 'iranian', englishTag: 'Mystic Persian Setar', desc: 'نوای خلوت، عرفانی و سیم مشتاق' },
  { id: 'santur', name: 'سنتور کریستالی', category: 'iranian', englishTag: 'Persian Santur', desc: 'مضراب‌های چوبی، طنین زنگ‌وار زهی' },
  { id: 'kamancheh', name: 'کمانچه لری و سنتی', category: 'iranian', englishTag: 'Acoustic Kamancheh', desc: 'آرشه غمگین و پرشور، نوای کوهستان' },
  { id: 'ney', name: 'نی هفت‌بند عرفانی', category: 'iranian', englishTag: 'Persian Ney Flute', desc: 'دمیدن سوزناک نای، حس مولانا و فراق' },
  { id: 'qanun', name: 'قانون زهی مضرابی', category: 'iranian', englishTag: 'Plucked Persian Qanun', desc: 'ریزش ریز زنگین مضراب‌ها' },
  { id: 'oud', name: 'عود و بربط کهن', category: 'iranian', englishTag: 'Deep Acoustic Barbat and Oud', desc: 'صدای بم، مخملی و رازآلود مشرق‌زمین' },
  { id: 'duduk', name: 'دودوک کوهستانی', category: 'iranian', englishTag: 'Soulful Armenian/Persian Duduk', desc: 'نوای بادی اندوه‌بار و سینمایی قفقاز' },
  { id: 'ghaychak', name: 'قیچک باس بلوچستان', category: 'iranian', englishTag: 'Resonant Ghaychak Bass', desc: 'آرشه‌ای خش‌دار و اساطیری کویر' },
  { id: 'ney_anban', name: 'نی‌انبان شاد بوشهری', category: 'iranian', englishTag: 'Festive Southern Ney-Anban Bagpipe', desc: 'ضرب ۶/۸ پایکوبی و دریای جنوب' },
  // سازهای کوبه‌ای و ضربی
  { id: 'tombak', name: 'تنبک پوستی ضربی', category: 'percussion', englishTag: 'Persian Wooden Tombak', desc: 'ریزها، پلنگ‌ها و ریتم اصیل ایرانی' },
  { id: 'daf', name: 'دف زنگوله‌دار حماسی', category: 'percussion', englishTag: 'Jingled Persian Daf Drum', desc: 'کوبش‌های سنگین خانقاهی و شورانگیز' },
  { id: 'dammam', name: 'دمام و سنج جنوب', category: 'percussion', englishTag: 'Heavy Dammam and Senj Chants', desc: 'کوبش حماسی و آیینی خلیج فارس' },
  { id: 'dayereh', name: 'دایره زنگی محلی', category: 'percussion', englishTag: 'Folk Dayereh Percussion', desc: 'ریتم رقصان و شادی‌آور مجالس' },
  { id: 'live_drums', name: 'درامز زنده استودیویی', category: 'percussion', englishTag: 'Tight Live Studio Drum Kit', desc: 'اسنر زنده، کیک پانچ و سنج‌های پرحرارت' },
  { id: 'trap_808', name: 'بیس و ساب ۸۰۸ کوبنده', category: 'percussion', englishTag: 'Deep Sub 808 and Sharp Trap Snares', desc: 'لرزاننده باندها و های‌هت‌های رپ' },
  // سازهای غربی و ارکسترال
  { id: 'grand_piano', name: 'پیانو گرند آکوستیک', category: 'western', englishTag: 'Yamaha C7 Concert Grand Piano', desc: 'کلیدهای عاجی پرطنین، هارمونی بالاد' },
  { id: 'rhodes', name: 'پیانو الکتریک فندر رودز', category: 'western', englishTag: 'Vintage 1974 Fender Rhodes Mk1', desc: 'بل‌های گرم، چایم و آکورد نئو سول' },
  { id: 'nylon_guitar', name: 'گیتار نایلون کلاسیک/فلامنکو', category: 'western', englishTag: 'Spanish Nylon Acoustic Guitar', desc: 'آرپژهای گرم، فینگرپیکینگ صمیمی' },
  { id: 'electric_guitar', name: 'گیتار الکتریک و اوردرایو', category: 'western', englishTag: 'Overdriven Stratocaster Electric Guitar', desc: 'ریف‌های راک، سولوهای احساسی' },
  { id: 'guitar_solo', name: 'سولو گیتار الکتریک واه‌واه', category: 'western', englishTag: 'Screaming Wah-Wah Lead Guitar Solo', desc: 'فریاد سیم‌ها در نقطه عطف و سولو' },
  { id: 'bass_guitar', name: 'گیتار بیس الکتریک فندر', category: 'western', englishTag: 'Fender Jazz Bass Guitar', desc: 'خط بیس زنده، گروو محرک موزیک' },
  { id: 'double_bass', name: 'کنترباس آکوستیک آرشه‌ای', category: 'western', englishTag: 'Upright Acoustic Double Bass', desc: 'بیس عمیق چوبی برای جاز و ارکستر' },
  { id: 'solo_cello', name: 'ویولنسل سلو غمگین', category: 'western', englishTag: 'Soulful Expressive Solo Cello', desc: 'آرشه‌های جان‌سوز در بم‌ترین پرده‌ها' },
  { id: 'lush_strings', name: 'ارکستر زهی سمفونیک', category: 'western', englishTag: 'Lush 40-Piece Symphonic String Section', desc: 'چکاوک ویولن‌ها و اوج‌های باشکوه' },
  { id: 'saxophone', name: 'ساکسوفون جاز شبانه', category: 'western', englishTag: 'Velvety Tenor Saxophone', desc: 'نفس‌های برنجی در هوای بارانی شهر' },
  { id: 'trumpet_muted', name: 'ترومپت میوت‌دار نوآر', category: 'western', englishTag: 'Harmon Muted Jazz Trumpet', desc: 'تنهایی شب، کافه‌های دودی و راز' },
  { id: 'accordion', name: 'آکاردئون نوستالژیک', category: 'western', englishTag: 'Nostalgic French/Eastern Accordion', desc: 'حس کوچه‌های بارانی پاریس و لاله زار' },
  { id: 'moog_synth', name: 'سینت‌سایزر آنالوگ موگ', category: 'western', englishTag: 'Analog Moog Sub 37 Bass and Leads', desc: 'بیس‌های گرم آنالوگ و پدهای رترو' },
  { id: 'ambient_pads', name: 'پدهای امبینت ابری و سینمایی', category: 'western', englishTag: 'Lush Ethereal Ambient Synth Pads', desc: 'اتمسفر کیهانی و اقیانوس صدا' },
];

// 4. TEMPO / BPM (تنوع ۵ گزینه تمپو و کسر میزان)
export const TEMPO_OPTIONS = [
  { id: 'auto', label: 'خودکار بر اساس سبک و ساختار (Auto by Genre)', short: 'خودکار با سبک' },
  { id: 'slow', label: 'آرام، والس و اسلو (55-80 BPM)', short: 'آرام (55-80 BPM)' },
  { id: 'mid', label: 'متوسط، ریتمیک و پیوسته (85-110 BPM)', short: 'متوسط (85-110 BPM)' },
  { id: 'dance_6_8', label: 'ریتمیک شاد ۶/۸ پایکوبی (115-130 BPM)', short: 'شاد ۶/۸ (115-130 BPM)' },
  { id: 'fast', label: 'تند، هاردکور و پرحرارت (135-165+ BPM)', short: 'تند (135-165+ BPM)' },
];

// 5. MOOD OPTIONS (تنوع ۱۶ حس و اتمسفر)
export const MOOD_OPTIONS = [
  { id: 'حماسی', label: 'حماسی و ملی میهنی (Epic & Patriotic)', short: 'حماسی و ملی' },
  { id: 'اعتراضی', label: 'اعتراضی، دارک و خیابانی (Protest & Street Gritty)', short: 'اعتراضی و خیابانی' },
  { id: 'اگزیستانسیال', label: 'عمیق، فلسفی و اگزیستانسیال (Existential & Thought-Provoking)', short: 'فلسفی و اگزیستانسیال' },
  { id: 'دلتنگی_غربت', label: 'دلتنگی، غم پاییزی و غربت (Nostalgic Heartache & Autumn Melancholy)', short: 'دلتنگی و غربت پاییزی' },
  { id: 'عصیانگر', label: 'خشمگین، پرحرارت و عصیان‌گر (Aggressive, Fiery Anger & Moshpit)', short: 'خشمگین و عصیان‌گر' },
  { id: 'احساسی', label: 'احساسی، پرشور و عاشقانه پاک (Romantic, Passionate & Devoted)', short: 'عاشقانه و پرشور' },
  { id: 'شاد', label: 'شاد و ریتمیک (جشن، عروسی و پایکوبی)', short: 'شاد و پایکوبی' },
  { id: 'غمگین', label: 'غمگین، دل‌شکسته و اشکبار (Deep Melancholic & Heartbroken)', short: 'غمگین و دل‌شکسته' },
  { id: 'انگیزشی', label: 'انگیزشی، تسخیرناپذیر و پیروز (Triumphant & Unstoppable Motivation)', short: 'انگیزشی و تسخیرناپذیر' },
  { id: 'عرفانی', label: 'عرفانی، صوفیانه و کیهانی (Mystical, Transcendental & Cosmic)', short: 'عرفانی و کیهانی' },
  { id: 'نوستالژیک', label: 'نوستالژیک و خاطره‌انگیز دهه ۵۰ و ۶۰ (Retro Golden Era Nostalgia)', short: 'نوستالژیک دهه ۵۰ و ۶۰' },
  { id: 'تعلیق_سینمایی', label: 'دلهره‌آور، سینمایی و تعلیق‌برانگیز (Cinematic Thriller & Suspenseful)', short: 'دلهره‌آور و تعلیق' },
  { id: 'سوررئال', label: 'سوررئال، رویاگونه و اثیری (Dreamy, Psychedelic & Surreal Ethereal)', short: 'سوررئال و رویاگونه' },
  { id: 'آرامش‌بخش', label: 'آرامش‌بخش، ملو و شبانه (Nocturnal Chill, Mellow & Ambient Peace)', short: 'آرامش‌بخش و شبانه' },
  { id: 'امیدبخش', label: 'امیدبخش، طلوع صبح و روشنایی پس از ظلمت (Radiant Hope & New Dawn)', short: 'امیدبخش و طلوع نو' },
  { id: 'کولی‌وار', label: 'کولی‌وار، رها و پرواز در دشت (Bohemian Gypsy Nomad & Wild Freedom)', short: 'کولی‌وار و رهایی' },
];

// 6. VOCALS (تنوع ۹ جنس و استایل صدا)
export const VOCAL_OPTIONS = [
  { id: 'مرد_گرم', label: 'با صدای مرد بم، گرم و پرطنین (Warm Baritone Male)', short: 'صدای مرد بم و گرم' },
  { id: 'مرد_سنتی', label: 'با صدای مرد چپ‌کوک و تنور سنتی با تحریر (Traditional Tenor with Tahrir)', short: 'صدای مرد سنتی با تحریر' },
  { id: 'مرد_راک', label: 'با صدای مرد راک خشن و دیستورت (Gritty Raspy Rock Male)', short: 'صدای مرد راک خشن' },
  { id: 'زن_سوپرانو', label: 'با صدای زن سوپرانو پروازنده و احساسی (Soaring Emotional Soprano Female)', short: 'صدای زن سوپرانو اوج‌گیر' },
  { id: 'زن_آلتو', label: 'با صدای زن بم و مخملی آلتو (Velvety Intimate Alto Female)', short: 'صدای زن مخملی آلتو' },
  { id: 'دوئت', label: 'دو صدایی همخوانی زن و مرد (Harmonious Male & Female Duet)', short: 'زن و مرد (دو صدایی)' },
  { id: 'کرال_حماسی', label: 'همخوانی گروهی کُرال حماسی و ارکسترال (Epic Symphonic Choir)', short: 'همخوانی کُرال حماسی' },
  { id: 'رپ_خیابانی', label: 'دلیوری خیابانی و فلو کوبنده رپ (Aggressive Street Rap Delivery)', short: 'فلو کوبنده رپ' },
  { id: 'نجوا_صمیمی', label: 'نجوا و زمزمه صمیمی آکوستیک (Whispered Intimate ASMR Vocal)', short: 'نجوا و زمزمه صمیمی' },
];

// 7. LANGUAGES
export const DEFAULT_LANGUAGES = [
  'فارسی',
  'لری',
  'کردی',
  'گیلکی',
  'ترکی',
  'انگلیسی',
  'بلوچی',
  'مازندرانی',
  'عربی',
  'فرانسوی',
];

// 7. DIVERSE QUICK PROMPTS COVERING ALL GENRES
export const QUICK_PROMPTS = [
  {
    title: 'تکست رپ اعتراضی و خیابانی (بیس ۸۰۸ سنگین)',
    genre: GENRE_OPTIONS[4].label, // رپ هاردکور خیابانی و اعتراضی
    songType: SONG_TYPE_OPTIONS[4].label, // تکست رپ چند ورس با هوک و پانچ‌لاین
    prompt:
      'یک تکست رپ اعتراضی خیابانی با فلو تند، قافیه‌های چندسیلابی پیوسته، بیت کوبنده و بیس ۸۰۸ درباره خروش نسل جوان، بیداری و ایستادگی با صدای مرد بنویس',
    vocal: VOCAL_OPTIONS[7].label, // فلو کوبنده رپ
    mood: MOOD_OPTIONS[1].label, // اعتراضی، دارک و خیابانی
    tempo: TEMPO_OPTIONS[2].label, // متوسط (85-110 BPM)
    languages: ['فارسی'],
  },
  {
    title: 'راک آلترناتیو آتشین با گیتار الکتریک و درامز',
    genre: GENRE_OPTIONS[12].label, // راک کلاسیک و آلترناتیو
    songType: SONG_TYPE_OPTIONS[10].label, // راک آنتم با سولو گیتار الکتریک
    prompt:
      'یک ترانه راک آلترناتیو آتشین و پرانرژی با ریف‌های سنگین گیتار الکتریک دیستورشن، سولو کوبنده و درامز زنده درباره شکستن قفس و فریاد رهایی بنویس',
    vocal: VOCAL_OPTIONS[2].label, // صدای مرد راک خشن
    mood: MOOD_OPTIONS[8].label, // انگیزشی و تسخیرناپذیر
    tempo: TEMPO_OPTIONS[4].label, // تند (135-165+ BPM)
    languages: ['فارسی'],
  },
  {
    title: 'تصنیف اصیل سنتی در دستگاه شور با سه‌تار و دف',
    genre: GENRE_OPTIONS[10].label, // سنتی و دستگاهی اصیل
    songType: SONG_TYPE_OPTIONS[6].label, // تصنیف، غزل و آواز دستگاهی کهن
    prompt:
      'یک تصنیف عارفانه و پرشور سنتی در دستگاه شور و گوشه حجاز با نوای سه‌تار، نی، تنبک و دف و تحریرهای اصیل آوازی بنویس',
    vocal: VOCAL_OPTIONS[3].label, // صدای زن سوپرانو
    mood: MOOD_OPTIONS[9].label, // عرفانی، صوفیانه و کیهانی
    tempo: TEMPO_OPTIONS[1].label, // آرام (55-80 BPM)
    languages: ['فارسی'],
  },
  {
    title: 'سرود حماسی جاویدنامان وطن و سربازان گارد جاویدان',
    genre: GENRE_OPTIONS[20].label, // حماسی و سینمایی سمفونیک
    songType: SONG_TYPE_OPTIONS[19].label, // سرود ملی و مارش باشکوه حماسی
    prompt:
      'یک ترانهٔ حماسی و احساسی دربارهٔ جاویدنامان وطن بساز که با فدا کردن جانشان به ستاره‌هایی در پیشانی ایران تبدیل شده‌اند. ما سربازان گارد جاویدان، در کنار شاه و میهن، تا ابد ادامه‌دهندهٔ راه آنان هستیم و هرگز نمی‌گذاریم نام و یادشان فراموش شود.',
    vocal: VOCAL_OPTIONS[6].label, // همخوانی گروهی کُرال حماسی
    mood: MOOD_OPTIONS[0].label, // حماسی و ملی میهنی
    tempo: TEMPO_OPTIONS[2].label, // متوسط (85-110 BPM)
    languages: ['فارسی'],
  },
  {
    title: 'ترک دریل دارک مدرن با اسلاید ۸۰۸ و گیتار',
    genre: GENRE_OPTIONS[1].label, // ترپ و دریل دارک مدرن
    songType: SONG_TYPE_OPTIONS[5].label, // دریل دارک با ساختار دراپ
    prompt:
      'یک ترک دریل دارک مدرن با گیتار سمپل غمگین، های‌هت‌های تریپلت فوق‌سریع و اسلاید ۸۰۸ درباره واقعیت‌های تلخ شب‌های شهر بنویس',
    vocal: VOCAL_OPTIONS[7].label, // فلو کوبنده رپ
    mood: MOOD_OPTIONS[1].label, // اعتراضی، دارک و خیابانی
    tempo: TEMPO_OPTIONS[4].label, // تند (135-165+ BPM)
    languages: ['فارسی'],
  },
  {
    title: 'ترانه شاد ۶/۸ بندری با نی‌انبان و دمام جنوب',
    genre: GENRE_OPTIONS[22].label, // شاد بندری ۶/۸ و موسیقی جنوب
    songType: SONG_TYPE_OPTIONS[13].label, // قطعه شاد پایکوبی ۶/۸
    prompt:
      'یک ترانه شاد پرانرژی ۶/۸ بندری با نوای اصیل نی‌انبان، دمام، کسر و دست‌افشانی پرشور لب دریا و جشن عروسی بنویس',
    vocal: VOCAL_OPTIONS[5].label, // دو صدایی همخوانی زن و مرد
    mood: MOOD_OPTIONS[6].label, // شاد و ریتمیک
    tempo: TEMPO_OPTIONS[3].label, // شاد ۶/۸ (115-130 BPM)
    languages: ['فارسی'],
  },
  {
    title: 'آر اند بی و نئو سول مخملی با ساکسوفون شبانه',
    genre: GENRE_OPTIONS[18].label, // آر اند بی، نئو سول و فانک
    songType: SONG_TYPE_OPTIONS[11].label, // اسلو جم و آر اند بی
    prompt:
      'یک ترانه آرام و مخملی R&B نئو سول شبانه با صدای پیانو الکتریک فندر رودز و ساکسوفون در هوای باران پاییزی بنویس',
    vocal: VOCAL_OPTIONS[4].label, // صدای زن مخملی آلتو
    mood: MOOD_OPTIONS[5].label, // احساسی، پرشور و عاشقانه پاک
    tempo: TEMPO_OPTIONS[1].label, // آرام (55-80 BPM)
    languages: ['فارسی'],
  },
  {
    title: 'ملودیک هاوس و کلاب دنس با دراپ الکترونیک',
    genre: GENRE_OPTIONS[15].label, // الکترونیک، هاوس و تکنو
    songType: SONG_TYPE_OPTIONS[12].label, // ترک پارتی با بیلدآپ و دراپ الکترونیک
    prompt:
      'یک موزیک الکترونیک پروگرسیو هاوس با آرپژهای آنالوگ، خط بیس پامپینگ و دراپ پرحرارت کلاب برای اوج پایکوبی بنویس',
    vocal: VOCAL_OPTIONS[0].label, // صدای مرد بم و گرم
    mood: MOOD_OPTIONS[6].label, // شاد و ریتمیک
    tempo: TEMPO_OPTIONS[3].label, // شاد ۶/۸ / 115-130 BPM
    languages: ['فارسی'],
  },
  {
    title: 'ترانه چندزبانه اقوام: فارسی + کردی + لری + گیلکی',
    genre: GENRE_OPTIONS[25].label, // تلفیقی و ورلد فیوژن جهانی
    songType: SONG_TYPE_OPTIONS[1].label, // ترانه کامل با ورس، کورس و بریج
    prompt:
      'یک ترانه چندزبانه حماسی و شورانگیز با ترکیب زبان‌های فارسی، کردی، لری و گیلکی در وصف همبستگی، عشق به وطن و رهایی بنویس',
    vocal: VOCAL_OPTIONS[5].label, // دو صدایی همخوانی زن و مرد
    mood: MOOD_OPTIONS[0].label, // حماسی و ملی میهنی
    tempo: TEMPO_OPTIONS[2].label, // متوسط (85-110 BPM)
    languages: ['فارسی', 'کردی', 'لری', 'گیلکی'],
  },
];

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return [
      {
        id: 'session-default',
        title: 'استودیو ترانه‌سرایی حرفه‌ای',
        subtitle: 'آماده دریافت سفارش در سبک‌های مختلف',
        updatedAt: 'همین الان',
        messages: [],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || 'session-default';
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');

  // Song Parameters State
  const [selectedGenre, setSelectedGenre] = useState<string>(GENRE_OPTIONS[0].label);
  const [selectedSongType, setSelectedSongType] = useState<string>(SONG_TYPE_OPTIONS[0].label);
  const [selectedTempo, setSelectedTempo] = useState<string>(TEMPO_OPTIONS[0].label);
  const [selectedVocal, setSelectedVocal] = useState<string>(VOCAL_OPTIONS[0].label);
  const [selectedMood, setSelectedMood] = useState<string>(MOOD_OPTIONS[0].label);

  // Multi-language state
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['فارسی']);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>(DEFAULT_LANGUAGES);
  const [customLangInput, setCustomLangInput] = useState<string>('');
  const [showAddCustomLang, setShowAddCustomLang] = useState<boolean>(false);

  // Active Option Tab in Settings Panel
  const [activeOptionTab, setActiveOptionTab] = useState<'genre' | 'structure' | 'instruments' | 'tempo' | 'mood' | 'vocal' | 'lang'>('genre');

  // Selected Instruments (سازبندی و نوع ساز انتخابی مخاطب)
  const [selectedInstruments, setSelectedInstruments] = useState<string[]>([]);
  const [instrumentCategoryFilter, setInstrumentCategoryFilter] = useState<'all' | 'iranian' | 'percussion' | 'western'>('all');



  // Saved Songs History & Archive State (accessible from 3-bar Drawer menu)
  const [savedSongs, setSavedSongs] = useState<SavedSong[]>(() => {
    try {
      const saved = localStorage.getItem(SAVED_SONGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });
  const [drawerTab, setDrawerTab] = useState<'sessions' | 'history'>('sessions');
  const [historySearch, setHistorySearch] = useState<string>('');
  const [selectedHistorySong, setSelectedHistorySong] = useState<SavedSong | null>(null);

  // Persian Songbook & Literary Treasury State (گنجینه شاهنامه، شعر فارسی و کتاب ترانه)
  const [isSongbookOpen, setIsSongbookOpen] = useState<boolean>(false);
  const [treasuryTab, setTreasuryTab] = useState<'literary' | 'songbook'>('literary');
  const [literaryEraFilter, setLiteraryEraFilter] = useState<'all' | 'shahnameh' | 'classical' | 'modern'>('all');
  const [songbookSearch, setSongbookSearch] = useState<string>('');
  const [songbookCategory, setSongbookCategory] = useState<string>('all');
  const [activeSongbookEntry, setActiveSongbookEntry] = useState<SongbookEntry | null>(null);
  const [activeLiteraryWork, setActiveLiteraryWork] = useState<LiteraryWorkEntry | null>(null);

  // Horizontal Train-Rail Refs & Drag State
  const optionsRailRef = useRef<HTMLDivElement>(null);
  const railDragRef = useRef<{ isDown: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // Manual Lyric / Song Editing Modal State (ویرایش ترانه توسط مخاطب)
  const [manualEditState, setManualEditState] = useState<{
    isOpen: boolean;
    messageId: string;
    originalSong: SongGenerationResult;
    title: string;
    lyrics: string;
    musicPrompt: string;
    composerNote: string;
    isAuditing: boolean;
    auditResult?: SongQualityAudit;
  } | null>(null);

  // AI Song Revision / Editing Modal State (ویرایش ترانه توسط هوش مصنوعی)
  const [aiEditState, setAiEditState] = useState<{
    isOpen: boolean;
    messageId: string;
    song: SongGenerationResult;
    instruction: string;
    isSubmitting: boolean;
    error?: string;
  } | null>(null);

  const [showOptionsBar, setShowOptionsBar] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedMap, setCopiedMap] = useState<{ [key: string]: boolean }>({});

  // Auto-retry Notification State (وضعیت بازتلاش خودکار با مدل پایدار جایگزین)
  const [retryNotification, setRetryNotification] = useState<string | null>(null);

  // Smart Rhyme Assistant State for Manual Lyric Editing (دستیار قافیه هوشمند داستانی)
  const [rhymeAssistant, setRhymeAssistant] = useState<{
    targetWord: string;
    isLoading: boolean;
    suggestions: Array<{ rhyme: string; meaning: string; sampleLine: string }>;
    error?: string;
    customInput: string;
  }>({
    targetWord: '',
    isLoading: false,
    suggestions: [],
    customInput: '',
  });

  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_SONGS_KEY, JSON.stringify(savedSongs));
    } catch {
      // Ignore
    }
  }, [savedSongs]);



  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const scrollToBottom = () => {
    const container = chatScrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, isLoading]);

  // Automatically save or bookmark song into persistent History archive
  const saveSongToHistory = (
    song: SongGenerationResult,
    source?: string,
    actionTrigger: 'copy_lyrics' | 'copy_prompt' | 'download' | 'manual' = 'manual'
  ) => {
    setSavedSongs((prev) => {
      // Check if song with identical title and lyrics already exists
      const existingIndex = prev.findIndex(
        (s) => s.title === song.title && s.songResult.lyrics === song.lyrics
      );
      const timeStr = new Date().toLocaleDateString('fa-IR', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          savedAt: timeStr,
          actionTrigger,
        };
        return updated;
      }

      const newEntry: SavedSong = {
        id: `saved-song-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: song.title || 'ترانه بدون عنوان',
        songResult: song,
        savedAt: timeStr,
        source: source || 'studio',
        actionTrigger,
      };
      return [newEntry, ...prev];
    });
  };

  const copyToClipboard = (text: string, id: string, songToSave?: SongGenerationResult, isPrompt?: boolean) => {
    navigator.clipboard.writeText(text);
    setCopiedMap((prev) => ({ ...prev, [id]: true }));
    if (songToSave) {
      saveSongToHistory(songToSave, undefined, isPrompt ? 'copy_prompt' : 'copy_lyrics');
    }
    setTimeout(() => {
      setCopiedMap((prev) => ({ ...prev, [id]: false }));
    }, 2500);
  };



  const handleDownloadSong = (song: SongGenerationResult) => {
    const fileContent = `=====================================================
${song.title}
سبک موسیقی: ${song.genre || 'مشخص شده'}
ساختار ترانه: ${song.songType || 'ترانه کامل'}
زبان: ${song.language} | خواننده: ${song.vocalType} | حس: ${song.mood}
وزن عروضی / هجایی: ${song.poeticMeter}
طرح قافیه: ${song.rhymeScheme}
=====================================================

[SUNO AI - STYLE OF MUSIC PROMPT]
${song.musicPrompt}

[TEMPO & KEY]
${song.tempoAndKey}

[INSTRUMENTATION]
${song.instrumentation}

[EXCLUDE STYLES]
${song.excludeStyles}

=====================================================
[متن ترانه همراه با تگ‌های انگلیسی سونو]
=====================================================
${song.lyrics}

=====================================================
توضیحات آهنگساز و شاعر:
${song.composerNote}
آفریده شده در استودیو هوشمند ترانه سرای فرخزاد
=====================================================`;

    saveSongToHistory(song, undefined, 'download');

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${song.title.replace(/[\\/:*?"<>|]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleAddCustomLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customLangInput.trim();
    if (!trimmed) return;
    if (!availableLanguages.includes(trimmed)) {
      setAvailableLanguages([...availableLanguages, trimmed]);
    }
    if (!selectedLanguages.includes(trimmed)) {
      setSelectedLanguages([...selectedLanguages, trimmed]);
    }
    setCustomLangInput('');
    setShowAddCustomLang(false);
  };

  const handleStartNewChat = () => {
    const newId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: 'گفتگوی جدید و ترانه تازه',
      subtitle: `${selectedGenre.split('(')[0]} · ${selectedVocal.split('(')[0]}`,
      updatedAt: 'همین الان',
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    setInputText('');
    setIsDrawerOpen(false);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const resetSession: ChatSession = {
        id: `session-${Date.now()}`,
        title: 'گفتگوی جدید',
        subtitle: 'ترانه جدید',
        updatedAt: 'همین الان',
        messages: [],
      };
      setSessions([resetSession]);
      setActiveSessionId(resetSession.id);
    } else {
      setSessions(remaining);
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      }
    }
  };

  // Persian Songbook Handlers (الهام‌گیری و تنظیم استودیو در سبک ترانه‌سرایان معروف)
  const handleApplySongbookInspiration = (entry: SongbookEntry) => {
    if (entry.era === 'rap_protest') {
      const g = GENRE_OPTIONS.find((opt) => opt.id === 'rap_boombap') || GENRE_OPTIONS[0];
      setSelectedGenre(g.label);
      setSelectedSongType(SONG_TYPE_OPTIONS[2].label); // rap_storytelling
    } else if (entry.era === 'classic') {
      const g = GENRE_OPTIONS.find((opt) => opt.id === 'sonati') || GENRE_OPTIONS[0];
      setSelectedGenre(g.label);
      setSelectedSongType(SONG_TYPE_OPTIONS[5].label); // ghazal_tasnif
    } else {
      const g = GENRE_OPTIONS.find((opt) => opt.id === 'pop') || GENRE_OPTIONS[0];
      setSelectedGenre(g.label);
      setSelectedSongType(SONG_TYPE_OPTIONS[1].label); // full_song
    }

    if (entry.recommendedMood) {
      const foundMood = MOOD_OPTIONS.find((m) => m.label.includes(entry.recommendedMood!) || entry.recommendedMood!.includes(m.id));
      if (foundMood) setSelectedMood(foundMood.label);
    }

    if (entry.recommendedTempo) {
      const foundTempo = TEMPO_OPTIONS.find((t) => t.label.includes(entry.recommendedTempo!) || entry.recommendedTempo!.includes(t.id));
      if (foundTempo) setSelectedTempo(foundTempo.label);
    }

    const inspirationPrompt = `یک ترانه در سبک و فضای احساسی «${entry.title}» (${entry.lyricist}) بنویس، با وزن «${entry.poeticMeter || 'موزون'}» درباره دلدادگی، دلتنگی و عبور از شب.`;
    setInputText(inspirationPrompt);
    setIsSongbookOpen(false);
    setActiveSongbookEntry(null);
    if (textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  };

  // Literary DB Inspiration Handler (الهام‌گیری از شاهنامه و گنجینه شعر فارسی)
  const handleApplyLiteraryInspiration = (work: LiteraryWorkEntry) => {
    const matchedGenre =
      GENRE_OPTIONS.find((opt) => opt.id === work.recommendedGenreId) ||
      (work.recommendedGenreId === 'ballad_crescendo'
        ? GENRE_OPTIONS.find((opt) => opt.id === 'pop_golden_era')
        : undefined) ||
      GENRE_OPTIONS[0];
    setSelectedGenre(matchedGenre.label);

    if (work.era === 'shahnameh') {
      const st = SONG_TYPE_OPTIONS.find((o) => o.id === 'storytelling_epic') || SONG_TYPE_OPTIONS[0];
      setSelectedSongType(st.label);
    } else if (work.era === 'classical') {
      const st = SONG_TYPE_OPTIONS.find((o) => o.id === 'ghazal_tasnif') || SONG_TYPE_OPTIONS[0];
      setSelectedSongType(st.label);
    } else {
      const st =
        SONG_TYPE_OPTIONS.find((o) => o.id === 'sheer_nou_nimai') ||
        SONG_TYPE_OPTIONS.find((o) => o.id === 'chahar_pareh') ||
        SONG_TYPE_OPTIONS[1];
      setSelectedSongType(st.label);
    }

    const foundMood = MOOD_OPTIONS.find(
      (m) => m.label.includes(work.recommendedMoodKeyword) || m.id.includes(work.recommendedMoodKeyword)
    );
    if (foundMood) setSelectedMood(foundMood.label);

    const imageryHint = work.imageryBank.slice(0, 3).join('، ');
    const promptText = `درباره «${work.themes.slice(0, 3).join('، ')}» با تصاویر ${imageryHint} و در ضرب‌آهنگ «${work.poeticMeter}» (${work.author}) بسرای.`;
    setInputText(promptText);
    setIsSongbookOpen(false);
    setActiveLiteraryWork(null);
    if (textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  };

  // Horizontal Train-Rail Scroll & Drag Helpers
  const scrollOptionsRail = (direction: 'prev' | 'next') => {
    const el = optionsRailRef.current;
    if (!el) return;
    // In RTL, scrolling toward earlier items (right) is positive delta, next items (left) is negative delta
    const delta = direction === 'prev' ? 260 : -260;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleRailWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = optionsRailRef.current;
    if (!el) return;
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      el.scrollLeft -= e.deltaY;
    }
  };

  const handleRailMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = optionsRailRef.current;
    if (!el) return;
    railDragRef.current = {
      isDown: true,
      startX: e.pageX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleRailMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = optionsRailRef.current;
    if (!el || !railDragRef.current.isDown) return;
    const dx = e.pageX - railDragRef.current.startX;
    if (Math.abs(dx) > 6) {
      railDragRef.current.moved = true;
    }
    el.scrollLeft = railDragRef.current.scrollLeft - dx;
  };

  const handleRailMouseUpOrLeave = () => {
    railDragRef.current.isDown = false;
    setTimeout(() => {
      railDragRef.current.moved = false;
    }, 60);
  };

  const handleDownloadSongbookEntry = (entry: SongbookEntry) => {
    const fileContent = `=====================================================
کتاب ترانه ایرانیان: ${entry.title}
ترانه‌سرا: ${entry.lyricist}
خواننده: ${entry.singer}
${entry.composer ? `آهنگساز: ${entry.composer}\n` : ''}${entry.year ? `سال سرایش/انتشار: ${entry.year}\n` : ''}دوره ادبی: ${entry.eraLabel}
سبک موسیقی: ${entry.genre}
${entry.poeticMeter ? `وزن عروضی: ${entry.poeticMeter}\n` : ''}${entry.dastgahOrKey ? `دستگاه یا گام: ${entry.dastgahOrKey}\n` : ''}=====================================================

[داستان سرایش و تحلیل ادبی]
${entry.storyNote}

=====================================================
[متن ترانه]
=====================================================
${entry.lyrics}

=====================================================
برگرفته از بخش کتاب ترانه استودیو «ترانه سرای فرخزاد»
=====================================================`;

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${entry.title.replace(/[\\/:*?"<>|]/g, '_')}_${entry.lyricist.replace(/[\\/:*?"<>|]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Manual Editing Handlers (ویرایش مستقیم توسط مخاطب)
  const handleOpenManualEdit = (messageId: string, song: SongGenerationResult) => {
    setManualEditState({
      isOpen: true,
      messageId,
      originalSong: song,
      title: song.title,
      lyrics: song.lyrics,
      musicPrompt: song.musicPrompt,
      composerNote: song.composerNote,
      isAuditing: false,
      auditResult: song.qualityAudit,
    });
    setRhymeAssistant({
      targetWord: '',
      isLoading: false,
      suggestions: [],
      error: undefined,
      customInput: '',
    });
  };

  const handleFetchRhymes = async (targetWord: string, contextLine?: string) => {
    const clean = targetWord.replace(/[،.؛:!؟?«»"'\n\r\(\)\[\]]+/g, '').trim();
    if (!clean || clean.length < 2) return;

    setRhymeAssistant((prev) => ({
      ...prev,
      targetWord: clean,
      isLoading: true,
      error: undefined,
    }));

    try {
      const res = await fetch('/api/rhyme-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: clean,
          contextLine: contextLine || '',
          lyrics: manualEditState?.lyrics || '',
          genre: manualEditState?.originalSong.genre || selectedGenre,
          storyTheme: manualEditState?.title || selectedMood,
        }),
      });
      const data = await res.json();
      if (data.suggestions && data.suggestions.length > 0) {
        setRhymeAssistant((prev) => ({
          ...prev,
          targetWord: clean,
          isLoading: false,
          suggestions: data.suggestions,
          error: undefined,
        }));
      } else {
        setRhymeAssistant((prev) => ({
          ...prev,
          targetWord: clean,
          isLoading: false,
          suggestions: [],
          error: data.error || 'قافیه‌ای برای این واژه یافت نشد.',
        }));
      }
    } catch {
      setRhymeAssistant((prev) => ({
        ...prev,
        targetWord: clean,
        isLoading: false,
        suggestions: [],
        error: 'خطا در ارتباط با سرور دستیار قافیه.',
      }));
    }
  };

  const handleApplyRhymeToLyrics = (rhymeWord: string) => {
    if (!manualEditState) return;
    const wordToReplace = rhymeAssistant.targetWord;
    const current = manualEditState.lyrics;

    if (wordToReplace && current.includes(wordToReplace)) {
      // Replace the last occurrence or occurrences
      const updated = current.split(wordToReplace).join(rhymeWord);
      setManualEditState((prev) => (prev ? { ...prev, lyrics: updated } : null));
    } else {
      setManualEditState((prev) => (prev ? { ...prev, lyrics: `${current}\n${rhymeWord}` } : null));
    }
  };

  const handleAuditManualEdit = async () => {
    if (!manualEditState) return;
    setManualEditState((prev) => (prev ? { ...prev, isAuditing: true } : null));
    try {
      const res = await fetch('/api/audit-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lyrics: manualEditState.lyrics,
          genre: manualEditState.originalSong.genre || '',
          prompt: manualEditState.title,
        }),
      });
      const data = await res.json();
      if (data.audit) {
        setManualEditState((prev) =>
          prev ? { ...prev, auditResult: data.audit, isAuditing: false } : null
        );
      } else {
        setManualEditState((prev) => (prev ? { ...prev, isAuditing: false } : null));
      }
    } catch {
      setManualEditState((prev) => (prev ? { ...prev, isAuditing: false } : null));
    }
  };

  const handleSaveManualEdit = () => {
    if (!manualEditState) return;
    const updatedSong: SongGenerationResult = {
      ...manualEditState.originalSong,
      title: manualEditState.title.trim() || manualEditState.originalSong.title,
      lyrics: manualEditState.lyrics.trim(),
      musicPrompt: manualEditState.musicPrompt.trim(),
      composerNote: manualEditState.composerNote.trim(),
      qualityAudit: manualEditState.auditResult || manualEditState.originalSong.qualityAudit,
    };

    setSessions((prev) =>
      prev.map((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.id === manualEditState.messageId ? { ...m, songResult: updatedSong } : m
        ),
      }))
    );

    saveSongToHistory(updatedSong, undefined, 'manual');
    setManualEditState(null);
  };

  // AI Editing Handlers (ویرایش و بازبینی هوشمند توسط خود هوش مصنوعی)
  const handleOpenAiEdit = (messageId: string, song: SongGenerationResult) => {
    setAiEditState({
      isOpen: true,
      messageId,
      song,
      instruction: '',
      isSubmitting: false,
    });
  };

  const handleSubmitAiEdit = async (customInstruction?: string) => {
    if (!aiEditState) return;
    const instructionText = (customInstruction || aiEditState.instruction).trim();
    if (!instructionText) {
      setAiEditState((prev) =>
        prev ? { ...prev, error: 'لطفاً دستور یا درخواست ویرایش را مشخص کنید.' } : null
      );
      return;
    }

    setAiEditState((prev) =>
      prev ? { ...prev, isSubmitting: true, error: undefined } : null
    );

    try {
      const res = await fetch('/api/edit-song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentSong: aiEditState.song,
          instruction: instructionText,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setAiEditState((prev) =>
          prev
            ? {
                ...prev,
                isSubmitting: false,
                error: data.error || 'خطا در ویرایش ترانه توسط هوش مصنوعی.',
              }
            : null
        );
        return;
      }

      if (data.result) {
        const revisedSong: SongGenerationResult = data.result;
        setSessions((prev) =>
          prev.map((s) => ({
            ...s,
            messages: s.messages.map((m) =>
              m.id === aiEditState.messageId
                ? { ...m, songResult: revisedSong, source: data.source || m.source }
                : m
            ),
          }))
        );

        saveSongToHistory(revisedSong, data.source || 'studio', 'manual');
        setAiEditState(null);
      }
    } catch (e: any) {
      setAiEditState((prev) =>
        prev
          ? {
              ...prev,
              isSubmitting: false,
              error: `عدم امکان ارتباط با سرور: ${e?.message || 'خطا'}`,
            }
          : null
      );
    }
  };

  const handleSendMessage = async (customPrompt?: string, customLangs?: string[]) => {
    const promptToSend = (customPrompt !== undefined ? customPrompt : inputText).trim();
    if (!promptToSend || isLoading) return;

    const langsToSend = customLangs || selectedLanguages;

    const timeString = new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      timestamp: timeString,
      text: promptToSend,
    };

    const updatedTitle =
      activeSession.messages.length === 0
        ? promptToSend.slice(0, 32) + (promptToSend.length > 32 ? '...' : '')
        : activeSession.title;

    const langSummary =
      langsToSend.length > 1
        ? `چندزبانه (${langsToSend.join(' + ')})`
        : langsToSend[0];

    const genreSummary = selectedGenre.split('(')[0].trim();

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: updatedTitle,
              subtitle: `${genreSummary} · ${langSummary} · ${selectedVocal.split('(')[0]}`,
              updatedAt: 'همین الان',
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );

    if (customPrompt === undefined) {
      setInputText('');
    }
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          musicGenre: selectedGenre,
          songStructure: selectedSongType,
          tempoBpm: selectedTempo,
          vocalType: selectedVocal,
          mood: selectedMood,
          languages: langsToSend,
          language: langsToSend.join(' + '),
          selectedInstruments: selectedInstruments,
          conversationHistory: activeSession.messages.slice(-6).map((m) => ({
            text: m.text || m.songResult?.title || '',
            role: m.sender === 'user' ? 'user' : 'model',
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.error) {
        const errorMsg: ChatMessage = {
          id: `bot-err-${Date.now()}`,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
          error: data?.error || 'خطا در ارتباط با هوش مصنوعی استودیو.',
          failedProvider: 'studio',
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSession.id
              ? { ...s, messages: [...s.messages, errorMsg] }
              : s
          )
        );
        return;
      }

      if (data.result) {
        const botMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
          songResult: data.result,
          source: data.source || 'studio',
          warning: data.warning,
        };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSession.id
              ? {
                  ...s,
                  messages: [...s.messages, botMsg],
                }
              : s
          )
        );
      }
    } catch (err: any) {
      const botErr: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        error: `خطای شبکه در ارتباط با سرور: ${err?.message || 'مشکل اتصال اینترنت'}`,
        failedProvider: 'studio',
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSession.id
            ? { ...s, messages: [...s.messages, botErr] }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectQuickPrompt = (qp: (typeof QUICK_PROMPTS)[0]) => {
    setSelectedGenre(qp.genre);
    setSelectedSongType(qp.songType);
    setSelectedVocal(qp.vocal);
    setSelectedMood(qp.mood);
    setSelectedTempo(qp.tempo);
    setSelectedLanguages(qp.languages);
    setInputText(qp.prompt);
    handleSendMessage(qp.prompt, qp.languages);
  };

  const getProviderBadge = (_providerName?: string) => {
    return {
      label: 'هوش سرایش استودیو فرخزاد',
      short: '✨ هوش استودیو فرخزاد',
      bg: 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40',
    };
  };

  const activeGenreObj = GENRE_OPTIONS.find((g) => g.label === selectedGenre) || GENRE_OPTIONS[0];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 flex h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#090A0F] text-[#F4EFE6] font-sans select-text antialiased"
    >
      {/* Drawer Overlay for Mobile and Desktop */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />
          <aside className="relative z-50 w-80 max-w-[85vw] bg-[#0E1017] border-l border-white/10 flex flex-col h-full shadow-2xl transition-transform animate-in slide-in-from-right duration-200">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#F4EFE6]">
                    ترانه سرای فرخزاد
                  </h2>
                  <p className="text-[10px] text-[#8E8779]">
                    استودیو ترانه‌سرایی داستانی و پرامپت سونو
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 flex-1 flex flex-col overflow-hidden">
              <button
                type="button"
                onClick={handleStartNewChat}
                className="w-full py-2.5 px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>گفتگوی جدید و ترانه تازه</span>
              </button>

              {/* Studio AI Status in Drawer */}
              <div className="mt-2.5 w-full p-2.5 rounded-xl bg-[#171B2A] border border-[#D4AF37]/30 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span className="text-[#F4EFE6] font-semibold">هوش سرایش استودیو فرخزاد</span>
                </div>
                <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded text-emerald-300 font-semibold">
                  خودکار و فعال
                </span>
              </div>

              {/* Persian Literary Treasury & Songbook Button in Drawer */}
              <button
                type="button"
                onClick={() => {
                  setIsSongbookOpen(true);
                  setIsDrawerOpen(false);
                }}
                className="mt-2 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-[#D4AF37]/20 to-amber-500/10 hover:from-amber-500/25 hover:to-[#D4AF37]/30 border border-[#D4AF37]/50 text-xs text-[#F4EFE6] font-bold flex items-center justify-between transition-colors cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                  <span>گنجینه شاهنامه، شعر و ترانه</span>
                </div>
                <span className="text-[10px] bg-[#D4AF37] text-black font-extrabold px-1.5 py-0.5 rounded-full">
                  {LITERARY_WORKS.length + PERSIAN_SONGBOOK.length} اثر
                </span>
              </button>

              {/* Drawer Navigation Tabs: Sessions vs Saved Songs History */}
              <div className="mt-3 flex items-center p-1 bg-[#12141F] rounded-xl border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setDrawerTab('sessions')}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    drawerTab === 'sessions'
                      ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                      : 'text-[#A69F91] hover:text-[#F4EFE6]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>گفتگوها ({sessions.length.toLocaleString('fa-IR')})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('history')}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    drawerTab === 'history'
                      ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                      : 'text-[#A69F91] hover:text-[#F4EFE6]'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>تاریخچه ترانه‌ها ({savedSongs.length.toLocaleString('fa-IR')})</span>
                </button>
              </div>

              {/* Tab 1: Sessions List */}
              {drawerTab === 'sessions' && (
                <div className="mt-3 flex-1 overflow-y-auto space-y-2 pr-1">
                  <div className="text-[11px] font-medium text-[#8E8779] px-1 mb-1">
                    جلسات چت ذخیره‌شده ({sessions.length.toLocaleString('fa-IR')})
                  </div>
                  {sessions.map((sess) => {
                    const isCurrent = sess.id === activeSession.id;
                    return (
                      <div
                        key={sess.id}
                        onClick={() => {
                          setActiveSessionId(sess.id);
                          setIsDrawerOpen(false);
                        }}
                        className={`group rounded-xl p-3 border transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          isCurrent
                            ? 'bg-[#181B26] border-[#D4AF37]/50 shadow-sm'
                            : 'bg-[#11131C] border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-semibold text-[#F4EFE6] truncate">
                            {sess.title}
                          </h4>
                          <p className="text-[11px] text-[#8E8779] truncate mt-0.5">
                            {sess.subtitle}
                          </p>
                          <span className="text-[10px] text-[#696357] mt-1 block">
                            {sess.updatedAt}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(sess.id, e)}
                          title="حذف این گفتگو"
                          className="opacity-0 group-hover:opacity-100 p-1 text-[#696357] hover:text-rose-400 rounded-md transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab 2: Saved Songs History & Archive */}
              {drawerTab === 'history' && (
                <div className="mt-3 flex-1 flex flex-col overflow-hidden">
                  <div className="px-1 mb-2">
                    <input
                      type="text"
                      placeholder="جستجو در ترانه‌های ذخیره‌شده..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg bg-[#141724] border border-white/10 text-xs text-[#F4EFE6] placeholder-[#696357] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {savedSongs.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-[#8E8779] space-y-2">
                      <Bookmark className="w-8 h-8 text-[#D4AF37]/40 stroke-1" />
                      <p className="text-xs font-medium text-[#A69F91]">
                        هنوز ترانه‌ای در تاریخچه ثبت نشده است
                      </p>
                      <p className="text-[10px] text-[#696357] leading-relaxed">
                        با زدن دکمه «کپی متن ترانه»، «کپی پرامپت سونو» یا «دانلود فایل متنی»، ترانه به صورت خودکار در این تاریخچه بایگانی می‌شود.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                      {savedSongs
                        .filter(
                          (s) =>
                            !historySearch ||
                            s.title.toLowerCase().includes(historySearch.toLowerCase()) ||
                            (s.songResult.genre && s.songResult.genre.toLowerCase().includes(historySearch.toLowerCase()))
                        )
                        .map((s) => (
                          <div
                            key={s.id}
                            className="group rounded-xl p-2.5 bg-[#121522] border border-white/10 hover:border-[#D4AF37]/50 transition-all flex flex-col gap-1.5"
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-[#F4EFE6] truncate">
                                  {s.title}
                                </h5>
                                <div className="flex items-center gap-1 text-[10px] text-[#8E8779] mt-0.5">
                                  <span>{s.songResult.genre?.split('(')[0].trim() || 'ترانه'}</span>
                                  <span>·</span>
                                  <span>{s.savedAt}</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSavedSongs((prev) => prev.filter((item) => item.id !== s.id));
                                }}
                                title="حذف از تاریخچه"
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#696357] hover:text-rose-400 rounded-md transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* History Item Quick Actions */}
                            <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedHistorySong(s);
                                }}
                                className="flex-1 py-1 px-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-[#D4AF37] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                              >
                                <Eye className="w-3 h-3" />
                                <span>مشاهده کامل</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(s.songResult.lyrics, `hist-lyr-${s.id}`)}
                                title="کپی متن ترانه"
                                className="p-1 rounded bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-[#D4AF37] cursor-pointer"
                              >
                                {copiedMap[`hist-lyr-${s.id}`] ? (
                                  <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(s.songResult.musicPrompt, `hist-prm-${s.id}`)}
                                title="کپی پرامپت سونو"
                                className="p-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 cursor-pointer"
                              >
                                {copiedMap[`hist-prm-${s.id}`] ? (
                                  <Check className="w-3 h-3 text-emerald-400 stroke-[3]" />
                                ) : (
                                  <Music className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadSong(s.songResult)}
                                title="دانلود فایل متنی"
                                className="p-1 rounded bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* Drawer Footer Info */}
              <div className="pt-3 border-t border-white/10 text-[11px] text-[#696357] text-center">
                استودیو ترانه‌سرایی فرخزاد · آفرینش شعر داستانی و مهندسی پرامپت سونو v4
              </div>
            </div>
          </aside>
        </div>
      )}



      {/* Selected History Song Modal */}
      {selectedHistorySong && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
            onClick={() => setSelectedHistorySong(null)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-[#0F121C] border border-[#D4AF37]/50 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F4EFE6]">
                    {selectedHistorySong.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-[#8E8779] mt-0.5">
                    <span>سبک: {selectedHistorySong.songResult.genre || 'مشخص شده'}</span>
                    <span>·</span>
                    <span>تاریخ ثبت: {selectedHistorySong.savedAt}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHistorySong(null)}
                className="p-1 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions in Modal */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(selectedHistorySong.songResult.lyrics, `hist-modal-lyr-${selectedHistorySong.id}`)}
                className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                {copiedMap[`hist-modal-lyr-${selectedHistorySong.id}`] ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-950 stroke-[3]" />
                    <span>کپی شد!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>کپی متن ترانه</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(selectedHistorySong.songResult.musicPrompt, `hist-modal-prm-${selectedHistorySong.id}`)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                {copiedMap[`hist-modal-prm-${selectedHistorySong.id}`] ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                    <span>کپی شد!</span>
                  </>
                ) : (
                  <>
                    <Music className="w-3.5 h-3.5" />
                    <span>کپی پرامپت سونو</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSong(selectedHistorySong.songResult)}
                className="px-3 py-1.5 rounded-lg bg-[#181C2A] hover:bg-[#22273B] border border-white/10 text-xs text-[#F4EFE6] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>دانلود فایل متنی</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const song = selectedHistorySong.songResult;
                  const histId = selectedHistorySong.id;
                  setSelectedHistorySong(null);
                  handleOpenManualEdit(histId, song);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#181C2A] hover:bg-[#22273B] border border-[#D4AF37]/50 text-xs text-[#D4AF37] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>ویرایش ترانه</span>
              </button>
            </div>

            {/* Quality Audit Summary in History Modal */}
            {selectedHistorySong.songResult.qualityAudit && (
              <div className="p-3 rounded-xl bg-[#090C14] border border-[#D4AF37]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <span>اعتبارسنجی بک‌اند: {selectedHistorySong.songResult.qualityAudit.verdict}</span>
                </span>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-[#D4AF37]">قافیه: {selectedHistorySong.songResult.qualityAudit.rhymeScore}٪</span>
                  <span className="text-emerald-400">وزن: {selectedHistorySong.songResult.qualityAudit.meterScore}٪</span>
                  <span className="text-cyan-400">روایت: {selectedHistorySong.songResult.qualityAudit.narrativeScore}٪</span>
                </div>
              </div>
            )}

            {/* Lyrics View */}
            <div className="p-4 rounded-xl bg-[#090B10] border border-white/10 overflow-hidden">
              <h4 className="text-xs font-bold text-[#D4AF37] mb-2 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                متن ترانه همراه با تگ‌های انگلیسی سونو:
              </h4>
              <pre
                dir="rtl"
                className="font-poetic text-sm text-[#F4EFE6] leading-relaxed whitespace-pre-wrap selection:bg-[#D4AF37]/30 max-h-64 overflow-y-auto"
              >
                {selectedHistorySong.songResult.lyrics}
              </pre>
            </div>

            {/* Suno Prompt View */}
            <div className="p-4 rounded-xl bg-[#090B10] border border-[#D4AF37]/40 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <Music className="w-3.5 h-3.5" />
                پرامپت انگلیسی سونو (Style of Music Prompt for Suno AI):
              </h4>
              <div
                dir="ltr"
                className="p-3 rounded-lg bg-[#111420] border border-white/10 font-mono-code text-xs text-emerald-300 leading-relaxed select-all"
              >
                {selectedHistorySong.songResult.musicPrompt}
              </div>
            </div>

            {selectedHistorySong.songResult.composerNote && (
              <p className="text-xs text-[#A69F91] leading-relaxed bg-[#141724] p-3 rounded-xl border border-white/5">
                {selectedHistorySong.songResult.composerNote}
              </p>
            )}
          </div>
        </div>
      )}

      {/* User Manual Lyric & Song Edit Modal (ویرایش توسط مخاطب) */}
      {manualEditState && manualEditState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
            onClick={() => setManualEditState(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-[#0F121C] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F4EFE6] flex items-center gap-2">
                    <span>ویرایش ترانه توسط شما (مخاطب)</span>
                    <span className="text-[10px] bg-[#D4AF37]/15 text-[#D4AF37] px-2 py-0.5 rounded border border-[#D4AF37]/30">
                      ویرایش دستی
                    </span>
                  </h3>
                  <p className="text-xs text-[#8E8779] mt-0.5">
                    متن ترانه، ابیات، تگ‌های سونو یا عنوان را آزادانه تغییر دهید و سپس اعتبارسنجی قافیه و وزن را بسنجید.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setManualEditState(null)}
                className="p-1.5 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Title Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#D4AF37] block">
                عنوان ترانه:
              </label>
              <input
                type="text"
                value={manualEditState.title}
                onChange={(e) =>
                  setManualEditState((prev) => (prev ? { ...prev, title: e.target.value } : null))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#141724] border border-white/10 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D4AF37]/60"
                placeholder="عنوان ترانه..."
              />
            </div>

            {/* Lyrics Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#D4AF37] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>متن کامل ترانه و تگ‌های انگلیسی سونو:</span>
                </label>
                <span className="text-[11px] text-[#8E8779]">
                  تگ‌هایی مانند [Intro]، [Verse]، [Chorus]، [Outro] را حفظ کنید.
                </span>
              </div>
              <textarea
                dir="rtl"
                rows={10}
                value={manualEditState.lyrics}
                onChange={(e) =>
                  setManualEditState((prev) => (prev ? { ...prev, lyrics: e.target.value } : null))
                }
                className="w-full p-3.5 rounded-xl bg-[#090B10] border border-white/10 font-poetic text-sm text-[#F4EFE6] leading-relaxed focus:outline-none focus:border-[#D4AF37]/60 resize-y"
                placeholder="متن ترانه خود را اینجا وارد یا ویرایش نمایید..."
              />
            </div>

            {/* Smart Rhyme Assistant (دستیار قافیه هوشمند داستانی) */}
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#131626] to-[#10121F] border border-[#D4AF37]/45 space-y-3 shadow-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#F4EFE6] block">
                      دستیار قافیه هوشمند (متناسب با داستان و وزن ترانه)
                    </span>
                    <span className="text-[10px] text-[#A69F91]">
                      روی هر کلمه از ترانه کلیک کنید یا کلمه مورد نظر را بنویسید تا ۳ قافیه متناسب با قصه دریافت نمایید.
                    </span>
                  </div>
                </div>

                {rhymeAssistant.isLoading && (
                  <span className="text-[11px] text-[#D4AF37] flex items-center gap-1 font-semibold">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>در حال یافتن ۳ قافیه هوشمند...</span>
                  </span>
                )}
              </div>

              {/* Quick Word Clicker: Line-ending words from current lyrics */}
              {(() => {
                const endingWords = manualEditState.lyrics
                  .split('\n')
                  .map((l) => l.trim())
                  .filter((l) => l.length > 0 && !l.startsWith('[') && !l.startsWith('('))
                  .map((l) => {
                    const cleanL = l.replace(/[،.؛:!؟?«»"']+/g, '').trim();
                    const words = cleanL.split(/\s+/);
                    return { word: words[words.length - 1], line: l };
                  })
                  .filter((item, idx, arr) => item.word && item.word.length >= 2 && arr.findIndex(x => x.word === item.word) === idx)
                  .slice(0, 14);

                return (
                  <div className="space-y-1.5 pt-1 border-t border-white/5">
                    <span className="text-[11px] text-[#8E8779] block">
                      کلمات انتهای ابیات ترانه شما (برای دریافت ۳ قافیه هوشمند روی کلمه کلیک کنید):
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {endingWords.map((item, idx) => {
                        const isSelected = rhymeAssistant.targetWord === item.word;
                        return (
                          <button
                            key={`${item.word}-${idx}`}
                            type="button"
                            onClick={() => handleFetchRhymes(item.word, item.line)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] font-bold shadow-sm ring-1 ring-[#D4AF37]'
                                : 'bg-[#181B28] text-[#E2DDD3] hover:text-[#D4AF37] border border-white/10 hover:border-[#D4AF37]/40'
                            }`}
                          >
                            <span>{item.word}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Custom Word Search Row */}
              <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                <input
                  type="text"
                  placeholder="یا نوشتن هر کلمه دیگر برای قافیه‌یابی هوشمند (مثلاً: خروش، طوفان، امید)..."
                  value={rhymeAssistant.customInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRhymeAssistant((prev) => ({ ...prev, customInput: val }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (rhymeAssistant.customInput.trim()) {
                        handleFetchRhymes(rhymeAssistant.customInput.trim());
                      }
                    }
                  }}
                  className="flex-1 h-8 px-3 rounded-lg bg-[#0C0E16] border border-white/10 text-xs text-[#F4EFE6] placeholder-[#696357] focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  disabled={rhymeAssistant.isLoading || !rhymeAssistant.customInput.trim()}
                  onClick={() => handleFetchRhymes(rhymeAssistant.customInput.trim())}
                  className="h-8 px-3 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] disabled:opacity-40 text-[#090A0F] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>یافتن قافیه</span>
                </button>
              </div>

              {/* Rhyme Suggestions Results Display */}
              {rhymeAssistant.suggestions.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#D4AF37] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>۳ قافیه پیشنهادی با معنای داستانی برای «{rhymeAssistant.targetWord}»:</span>
                    </span>
                    <span className="text-[10px] text-[#8E8779]">
                      برای اعمال در متن روی «جایگزینی در متن» کلیک کنید
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {rhymeAssistant.suggestions.map((sug, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#0B0D15] border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 transition-all flex flex-col justify-between gap-2 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
                            <span className="text-sm font-bold text-[#F4EFE6] font-poetic">
                              {sug.rhyme}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] font-semibold">
                              پیشنهاد #{idx + 1}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#A69F91] leading-relaxed mt-1.5">
                            💡 <strong className="text-[#E2DDD3]">تناسب داستانی:</strong> {sug.meaning}
                          </p>
                          {sug.sampleLine && (
                            <p className="text-[10px] text-[#8E8779] italic mt-1 bg-white/5 p-1.5 rounded-md font-poetic">
                              📜 «{sug.sampleLine}»
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/5">
                          <button
                            type="button"
                            onClick={() => handleApplyRhymeToLyrics(sug.rhyme)}
                            title="جایگزینی این قافیه در متن ترانه"
                            className="flex-1 py-1 px-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>جایگزینی در متن</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(sug.rhyme, `rhyme-sug-${idx}`)}
                            title="کپی واژه قافیه"
                            className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-[#D4AF37] cursor-pointer"
                          >
                            {copiedMap[`rhyme-sug-${idx}`] ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {rhymeAssistant.error && (
                <div className="text-[11px] text-amber-300 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                  ⚠️ {rhymeAssistant.error}
                </div>
              )}
            </div>

            {/* Live Backend Rhyme & Meter Validation Panel */}
            <div className="p-3.5 rounded-xl bg-[#121624] border border-[#D4AF37]/35 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <span className="text-xs font-bold text-[#F4EFE6]">
                    اعتبارسنجی بک‌اند برای متن ویرایش‌شده
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAuditManualEdit}
                  disabled={manualEditState.isAuditing}
                  className="px-3 py-1.5 rounded-lg bg-[#181C2B] hover:bg-[#22273B] border border-[#D4AF37]/40 text-xs text-[#D4AF37] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {manualEditState.isAuditing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>در حال ارزیابی وزن و قافیه...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>ارزیابی مجدد قافیه و وزن عروضی</span>
                    </>
                  )}
                </button>
              </div>

              {manualEditState.auditResult && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                  <div className="p-2 rounded-lg bg-[#0C0F17] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#8E8779]">دقت قافیه:</span>
                      <span className="font-bold text-[#D4AF37]">
                        {manualEditState.auditResult.rhymeScore}٪
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37] rounded-full"
                        style={{ width: `${manualEditState.auditResult.rhymeScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#0C0F17] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#8E8779]">وزن و ریتم عروضی:</span>
                      <span className="font-bold text-emerald-400">
                        {manualEditState.auditResult.meterScore}٪
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 rounded-full"
                        style={{ width: `${manualEditState.auditResult.meterScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-2 rounded-lg bg-[#0C0F17] border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#8E8779]">انسجام روایی:</span>
                      <span className="font-bold text-cyan-400">
                        {manualEditState.auditResult.narrativeScore}٪
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full bg-cyan-400 rounded-full"
                        style={{ width: `${manualEditState.auditResult.narrativeScore}%` }}
                      />
                    </div>
                  </div>

                  {manualEditState.auditResult.notes && (
                    <div className="col-span-1 sm:col-span-3 text-[11px] text-[#A69F91] bg-black/30 p-2 rounded-lg border border-white/5 mt-1">
                      💡 {manualEditState.auditResult.notes}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Suno Prompt Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>پرامپت انگلیسی سبک موسیقی سونو (Suno Style Prompt):</span>
              </label>
              <textarea
                dir="ltr"
                rows={2}
                value={manualEditState.musicPrompt}
                onChange={(e) =>
                  setManualEditState((prev) =>
                    prev ? { ...prev, musicPrompt: e.target.value } : null
                  )
                }
                className="w-full p-2.5 rounded-xl bg-[#090B10] border border-white/10 font-mono-code text-xs text-emerald-300 focus:outline-none focus:border-emerald-500/60"
                placeholder="Persian Rap, 808 Sub-Bass, Fast Flow, 92 BPM..."
              />
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setManualEditState(null)}
                className="px-4 py-2 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#A69F91] text-xs font-medium cursor-pointer transition-colors"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSaveManualEdit}
                className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>ذخیره تغییرات ترانه</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Song Refiner & Editor Modal (ویرایش ترانه توسط هوش مصنوعی) */}
      {aiEditState && aiEditState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
            onClick={() => !aiEditState.isSubmitting && setAiEditState(null)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-[#0F121C] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F4EFE6] flex items-center gap-2">
                    <span>ویرایش و ارتقای ترانه با هوش مصنوعی</span>
                    <span className="text-[10px] bg-purple-500/15 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">
                      ✨ هوش استودیو فرخزاد
                    </span>
                  </h3>
                  <p className="text-xs text-[#8E8779] mt-0.5">
                    ترانه «{aiEditState.song.title}» بر اساس دستور یا یکی از گزینه‌های زیر بازنویسی و اعتبارسنجی می‌شود.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !aiEditState.isSubmitting && setAiEditState(null)}
                disabled={aiEditState.isSubmitting}
                className="p-1.5 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Action Presets (پیش‌فرض‌های ویرایش سریع) */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#D4AF37] block">
                دستورات ویرایش آماده و پرتکرار (با یک کلیک اعمال کنید):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  {
                    id: 'poet-story',
                    title: '📜 تفکر شاعرانه و پیوند با قصه اصلی',
                    desc: 'تفکر در قامت شاعر اصیل و پیوند بی‌نقص معنای بیت‌ها با داستان اصلی',
                    prompt: 'دقیقاً مانند یک شاعر و ترانه‌سرای نابغه فکر کن و بنویس؛ معنا و تصاویر تمام بیت‌ها را مستقیماً با داستان اصلی ترانه پیوند بده و از آوردن کلمات بی‌ربط یا زوری صرفاً برای جور کردن قافیه اکیداً پرهیز نما.',
                  },
                  {
                    id: 'expand-length',
                    title: '📏 افزایش طول و تکمیل ساختار ترانه',
                    desc: 'بسط ترانه به ۲۸ تا ۳۴ مصراع با ورس ۱، کورس، ورس ۲، بریج و اوترو',
                    prompt: 'ترانه را به یک اثر کامل، پربار و بلند (حداقل ۲۸ الی ۳۴ مصراع) تبدیل کن؛ ورس اول، ترجیع‌بند، ورس دوم با حادثه داستانی جدید، بریج و اوترو را به کمال برسان.',
                  },
                  {
                    id: 'rhyme',
                    title: '🎯 تقویت و صیقل قافیه‌ها',
                    desc: 'پرهیز از تکرار، استفاده از حروف روی قوی‌تر و قافیه‌های طبیعی',
                    prompt: 'قافیه‌ها و هم‌آوایی‌های ابیات را صیقل بده، از کلمات وصله‌پینه‌ای پرهیز کن و قافیه‌های غنی‌تر و چندسیلابی بساز.',
                  },
                  {
                    id: 'meter',
                    title: '⚖️ اصلاح و توازن وزن عروضی',
                    desc: 'توازن هجاها و ریتم ضرب‌آهنگ بدون شکستگی وزن',
                    prompt: 'توازن هجاهای هر مصراع را دقیقاً منظم کن و ریتم و ضرب‌آهنگ عروضی شعر را بدون شکستگی وزن بازنویسی نما.',
                  },
                  {
                    id: 'narrative',
                    title: '📖 تعمیق پیوند روایی و دراماتیک',
                    desc: 'ارتقای تسلسل منطقی و پیوند داستانی عاطفی میان ابیات',
                    prompt: 'تسلسل معنایی و پیوند منطقی داستان را بین ابیات عمیق‌تر و روان‌تر کن تا داستان ترانه از آغاز تا پایان تاثیرگذارتر شود.',
                  },
                  {
                    id: 'hook',
                    title: '💥 بازنویسی هوک / کورس آهنگ',
                    desc: 'خلق ترجیع‌بند گیرا، ماندگار و مناسب برای همخوانی',
                    prompt: 'ترجیع‌بند و کورس آهنگ را بازنویسی کن تا به‌یادماندنی‌تر، ریتمیک‌تر و گیرا برای همخوانی مخاطب باشد.',
                  },
                  {
                    id: 'verse',
                    title: '➕ افزودن ورس دوم و بریج جدید',
                    desc: 'توسعه داستان آهنگ با ورس دوم و پل عاطفی جدید',
                    prompt: 'یک ورس جدید و بخش بریج عاطفی با قافیه‌های تازه به ترانه اضافه کن تا ساختار ترانه کامل‌تر شود.',
                  },
                  {
                    id: 'flow',
                    title: '⚡ فلو رپ تند و کوبنده',
                    desc: 'پانچ‌لاین‌های خیابانی و ریتم سریع‌تر هجاها',
                    prompt: 'فلو و ریتم ترانه را به ضرب‌آهنگ تند، کلمات کوبنده و پانچ‌لاین‌های خیابانی تغییر بده.',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAiEditState((prev) =>
                        prev ? { ...prev, instruction: item.prompt } : null
                      );
                    }}
                    className="p-2.5 rounded-xl bg-[#141724] hover:bg-[#1C2033] border border-white/5 hover:border-[#D4AF37]/40 text-right transition-all cursor-pointer space-y-0.5 group"
                  >
                    <span className="text-xs font-bold text-[#F4EFE6] group-hover:text-[#D4AF37] block">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-[#8E8779] block">
                      {item.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Instruction Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#F4EFE6] block">
                یا دستور ویرایش دلخواه خود را بنویسید:
              </label>
              <textarea
                dir="rtl"
                rows={3}
                value={aiEditState.instruction}
                onChange={(e) =>
                  setAiEditState((prev) =>
                    prev ? { ...prev, instruction: e.target.value } : null
                  )
                }
                placeholder="مثلاً: بخش ورس ۱ را غمگین‌تر کن، در کورس از واژه‌های کوه و باران استفاده کن و ریتم را حماسی‌تر بساز..."
                className="w-full p-3 rounded-xl bg-[#090B10] border border-white/10 text-xs sm:text-sm text-[#F4EFE6] leading-relaxed focus:outline-none focus:border-purple-500/60"
              />
            </div>

            {/* Error Notice */}
            {aiEditState.error && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiEditState.error}</span>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setAiEditState(null)}
                disabled={aiEditState.isSubmitting}
                className="px-4 py-2 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#A69F91] text-xs font-medium cursor-pointer transition-colors"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => handleSubmitAiEdit()}
                disabled={aiEditState.isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-[#D4AF37] hover:from-purple-500 hover:to-[#E5C354] text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg transition-all"
              >
                {aiEditState.isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>شاعر هوش مصنوعی در حال بازنویسی و اعتبارسنجی است...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>اعمال ویرایش و بازبینی هوشمند ترانه</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persian Literary Treasury & Songbook Main Modal (گنجینه شاهنامه، شعر فارسی و کتاب ترانه) */}
      {isSongbookOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
            onClick={() => setIsSongbookOpen(false)}
          />
          <div className="relative z-10 w-full max-w-5xl bg-[#0F121C] border border-[#D4AF37]/50 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 max-h-[94vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0 gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/25 to-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shadow-md shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-[#F4EFE6]">
                      گنجینه شاهنامه، شعر فارسی و کتاب ترانه
                    </h3>
                    <span className="text-[10px] bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 px-2 py-0.5 rounded-full font-bold">
                      {LITERARY_WORKS.length + PERSIAN_SONGBOOK.length} مرجع ادبی آفلاین و آنلاین
                    </span>
                  </div>
                  <p className="text-xs text-[#A69F91] mt-0.5">
                    دیتابیس جامع شاهنامه فردوسی، دیوان بزرگان ادب کهن، شعر نو و ترانه‌های ماندگار برای الگوبرداری و سرایش حرفه‌ای
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSongbookOpen(false)}
                className="p-2 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer transition-colors"
                title="بستن گنجینه ادبی"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Dual Switcher: Literary DB (Shahnameh & Poetry) vs Songbook */}
            <div className="flex items-center gap-2 p-1 bg-[#141724] rounded-xl border border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setTreasuryTab('literary')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  treasuryTab === 'literary'
                    ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                    : 'text-[#A69F91] hover:text-[#F4EFE6]'
                }`}
              >
                <Feather className="w-4 h-4 shrink-0" />
                <span>گنجینه شاهنامه و شعر فارسی ({LITERARY_WORKS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setTreasuryTab('songbook')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  treasuryTab === 'songbook'
                    ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                    : 'text-[#A69F91] hover:text-[#F4EFE6]'
                }`}
              >
                <Music className="w-4 h-4 shrink-0" />
                <span>کتاب ترانه ایرانیان ({PERSIAN_SONGBOOK.length})</span>
              </button>
            </div>

            {/* Search & Era Filter Bar */}
            <div className="space-y-2.5 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder={
                    treasuryTab === 'literary'
                      ? 'جستجو در شاهنامه، حافظ، مولانا، سعدی، فروغ، شاملو، سپهری، وزن عروضی یا واژگان تصویری...'
                      : 'جستجو در ترانه‌ها، نام ترانه‌سرا (فروغ، جنتی‌عطایی، سرفراز، بمانی...)، خواننده، وزن یا متن...'
                  }
                  value={songbookSearch}
                  onChange={(e) => setSongbookSearch(e.target.value)}
                  className="w-full h-10 pr-9 pl-9 rounded-xl bg-[#141724] border border-white/10 text-xs text-[#F4EFE6] placeholder-[#696357] focus:outline-none focus:border-[#D4AF37]/60"
                />
                <Search className="w-4 h-4 text-[#8E8779] absolute right-3 top-3 pointer-events-none" />
                {songbookSearch && (
                  <button
                    type="button"
                    onClick={() => setSongbookSearch('')}
                    className="absolute left-3 top-3 text-[#8E8779] hover:text-[#F4EFE6] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {treasuryTab === 'literary' ? (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                  {[
                    { id: 'all', label: 'همه آثار ادبی', count: LITERARY_WORKS.length },
                    {
                      id: 'shahnameh',
                      label: 'شاهنامه فردوسی',
                      count: LITERARY_WORKS.filter((w) => w.era === 'shahnameh').length,
                    },
                    {
                      id: 'classical',
                      label: 'ادب کهن (حافظ، مولانا، سعدی، خیام، نظامی، عطار)',
                      count: LITERARY_WORKS.filter((w) => w.era === 'classical').length,
                    },
                    {
                      id: 'modern',
                      label: 'شعر نو و معاصر (فروغ، شاملو، سپهری، نیما، سایه، مشیری)',
                      count: LITERARY_WORKS.filter((w) => w.era === 'modern').length,
                    },
                  ].map((cat) => {
                    const isCurrent = literaryEraFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setLiteraryEraFilter(cat.id as any)}
                        className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          isCurrent
                            ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                            : 'bg-[#151827] text-[#A69F91] hover:text-[#F4EFE6] border border-white/5'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span
                          className={`text-[10px] px-1.5 rounded-full font-mono ${
                            isCurrent ? 'bg-black/20 text-[#090A0F]' : 'bg-white/5 text-[#8E8779]'
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                  {[
                    { id: 'all', label: 'همه ترانه‌ها', count: PERSIAN_SONGBOOK.length },
                    {
                      id: 'farrokhzad',
                      label: 'مکتب فرخزاد (فروغ و فریدون)',
                      count: PERSIAN_SONGBOOK.filter((s) => s.era === 'farrokhzad').length,
                    },
                    {
                      id: 'golden',
                      label: 'عصر طلایی (جنتی‌عطایی، سرفراز، شهیار، زویا، هما)',
                      count: PERSIAN_SONGBOOK.filter((s) => s.era === 'golden').length,
                    },
                    {
                      id: 'classic',
                      label: 'تصنیف و کهن (رهی، سیمین، بیژن ترقی)',
                      count: PERSIAN_SONGBOOK.filter((s) => s.era === 'classic').length,
                    },
                    {
                      id: 'contemporary',
                      label: 'معاصر (یداللهی، بمانی، برزویی، گلرویی)',
                      count: PERSIAN_SONGBOOK.filter((s) => s.era === 'contemporary').length,
                    },
                    {
                      id: 'rap_protest',
                      label: 'هیپ‌هاپ داستانی و اجتماعی (یاس)',
                      count: PERSIAN_SONGBOOK.filter((s) => s.era === 'rap_protest').length,
                    },
                  ].map((cat) => {
                    const isCurrent = songbookCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSongbookCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          isCurrent
                            ? 'bg-[#D4AF37] text-[#090A0F] shadow-sm'
                            : 'bg-[#151827] text-[#A69F91] hover:text-[#F4EFE6] border border-white/5'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span
                          className={`text-[10px] px-1.5 rounded-full font-mono ${
                            isCurrent ? 'bg-black/20 text-[#090A0F]' : 'bg-white/5 text-[#8E8779]'
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cards Grid */}
            <div className="flex-1 overflow-y-auto pr-1">
              {treasuryTab === 'literary' ? (
                (() => {
                  const query = songbookSearch.trim().toLowerCase();
                  const filteredWorks = LITERARY_WORKS.filter((work) => {
                    const matchesEra = literaryEraFilter === 'all' || work.era === literaryEraFilter;
                    const matchesQuery =
                      !query ||
                      work.bookTitle.toLowerCase().includes(query) ||
                      work.author.toLowerCase().includes(query) ||
                      work.poeticMeter.toLowerCase().includes(query) ||
                      work.songwritingGuide.toLowerCase().includes(query) ||
                      work.themes.some((t) => t.toLowerCase().includes(query)) ||
                      work.imageryBank.some((i) => i.toLowerCase().includes(query)) ||
                      work.authenticLines.some((l) => l.toLowerCase().includes(query));
                    return matchesEra && matchesQuery;
                  });

                  if (filteredWorks.length === 0) {
                    return (
                      <div className="py-12 text-center space-y-2">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-[#8E8779]">
                          <Feather className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-[#F4EFE6]">
                          اثری با این کلیدواژه یافت نشد
                        </p>
                        <p className="text-xs text-[#8E8779]">
                          عبارت جستجو یا فیلتر دوره ادبی را تغییر دهید.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredWorks.map((work) => (
                        <div
                          key={work.id}
                          className="group rounded-2xl bg-[#131624] border border-white/10 hover:border-[#D4AF37]/50 p-4 transition-all flex flex-col justify-between shadow-md"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                              <span className="text-[10px] bg-amber-500/10 border border-amber-500/25 text-[#D4AF37] px-2 py-0.5 rounded-lg font-semibold">
                                {work.eraLabel}
                              </span>
                            </div>

                            <div>
                              <h4 className="text-sm font-bold text-[#F4EFE6] group-hover:text-[#D4AF37] transition-colors">
                                {work.bookTitle}
                              </h4>
                              <p className="text-xs text-[#D4AF37] font-semibold flex items-center gap-1.5 mt-1">
                                <Feather className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>شاعر / سراینده: {work.author}</span>
                              </p>
                            </div>

                            <div className="p-1.5 rounded-lg bg-[#0C0E17] border border-white/5 text-[11px] text-cyan-300">
                              <span className="text-[#8E8779]">وزن و عروض: </span>
                              {work.poeticMeter}
                            </div>

                            {/* Imagery chips */}
                            <div className="flex flex-wrap gap-1">
                              {work.imageryBank.slice(0, 3).map((img, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] px-2 py-0.5 rounded-md bg-[#1A1E2F] text-[#C5BFB5] border border-white/5"
                                >
                                  {img}
                                </span>
                              ))}
                            </div>

                            {/* Authentic Couplets Snippet */}
                            <div
                              onClick={() => setActiveLiteraryWork(work)}
                              className="p-2.5 rounded-xl bg-[#090B12] border border-white/5 font-poetic text-xs text-[#E2DDD3] leading-relaxed line-clamp-3 hover:border-white/15 transition-colors cursor-pointer"
                              title="برای خواندن ابیات و راهنمای ترانه‌سرایی کلیک کنید"
                            >
                              {work.authenticLines.slice(0, 2).join('\n')}
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-white/5 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActiveLiteraryWork(work)}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-[#191D2E] hover:bg-[#232840] border border-white/10 text-[11px] font-semibold text-[#F4EFE6] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>ابیات و الگو</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApplyLiteraryInspiration(work)}
                              className="py-1.5 px-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shrink-0 shadow-sm"
                              title="سرایش ترانه با الگوگیری از این اثر"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>سرایش در این سبک</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                (() => {
                  const filtered = PERSIAN_SONGBOOK.filter((entry) => {
                    const matchesCategory =
                      songbookCategory === 'all' || entry.era === songbookCategory;
                    const query = songbookSearch.trim().toLowerCase();
                    const matchesSearch =
                      !query ||
                      entry.title.toLowerCase().includes(query) ||
                      entry.lyricist.toLowerCase().includes(query) ||
                      entry.singer.toLowerCase().includes(query) ||
                      (entry.composer && entry.composer.toLowerCase().includes(query)) ||
                      (entry.poeticMeter && entry.poeticMeter.toLowerCase().includes(query)) ||
                      entry.storyNote.toLowerCase().includes(query) ||
                      entry.lyrics.toLowerCase().includes(query);
                    return matchesCategory && matchesSearch;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="py-12 text-center space-y-2">
                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-[#8E8779]">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-[#F4EFE6]">
                          ترانه‌ای با این مشخصات یافت نشد
                        </p>
                        <p className="text-xs text-[#8E8779]">
                          می‌توانید کلمه جستجو یا فیلتر دسته‌بندی را تغییر دهید.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filtered.map((entry) => {
                        const isCopied = !!copiedMap[`sb-${entry.id}`];
                        return (
                          <div
                            key={entry.id}
                            className="group rounded-2xl bg-[#131624] border border-white/10 hover:border-[#D4AF37]/50 p-4 transition-all flex flex-col justify-between shadow-md"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-1 flex-wrap">
                                <span className="text-[10px] bg-amber-500/10 border border-amber-500/25 text-[#D4AF37] px-2 py-0.5 rounded-lg font-semibold">
                                  {entry.eraLabel}
                                </span>
                                {entry.year && (
                                  <span className="text-[10px] text-[#696357] font-mono">
                                    {entry.year}
                                  </span>
                                )}
                              </div>

                              <div>
                                <h4 className="text-sm font-bold text-[#F4EFE6] group-hover:text-[#D4AF37] transition-colors">
                                  «{entry.title}»
                                </h4>
                                <p className="text-xs text-[#D4AF37] font-semibold flex items-center gap-1.5 mt-1">
                                  <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                                  <span>ترانه‌سرا: {entry.lyricist}</span>
                                </p>
                                <p className="text-[11px] text-[#8E8779] mt-0.5">
                                  با صدای {entry.singer}
                                  {entry.composer ? ` · آهنگساز: ${entry.composer}` : ''}
                                </p>
                              </div>

                              {entry.poeticMeter && (
                                <div className="p-1.5 rounded-lg bg-[#0C0E17] border border-white/5 text-[11px] text-cyan-300">
                                  <span className="text-[#8E8779]">وزن: </span>
                                  {entry.poeticMeter}
                                </div>
                              )}

                              <div
                                onClick={() => setActiveSongbookEntry(entry)}
                                className="p-2.5 rounded-xl bg-[#090B12] border border-white/5 font-poetic text-xs text-[#C5BFB5] leading-relaxed line-clamp-3 hover:border-white/15 transition-colors cursor-pointer"
                                title="برای خواندن متن کامل و داستان ترانه کلیک کنید"
                              >
                                {entry.lyrics.split('\n').slice(0, 4).join('\n')}
                              </div>
                            </div>

                            <div className="pt-3 mt-3 border-t border-white/5 flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setActiveSongbookEntry(entry)}
                                className="flex-1 py-1.5 px-2 rounded-lg bg-[#191D2E] hover:bg-[#232840] border border-white/10 text-[11px] font-semibold text-[#F4EFE6] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                title="مشاهده متن کامل و تحلیل ادبی"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>متن و تحلیل</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleApplySongbookInspiration(entry)}
                                className="py-1.5 px-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-colors shrink-0 shadow-sm"
                                title="الهام‌گیری و تنظیم استودیو در این سبک"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span className="hidden xs:inline">الهام در استودیو</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => copyToClipboard(entry.lyrics, `sb-${entry.id}`)}
                                className="p-1.5 rounded-lg bg-[#191D2E] hover:bg-[#232840] border border-white/10 text-[#8E8779] hover:text-[#F4EFE6] cursor-pointer transition-colors"
                                title="کپی متن ترانه"
                              >
                                {isCopied ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()
              )}
            </div>

            {/* Modal Footer Note */}
            <div className="pt-3 border-t border-white/10 text-[11px] text-[#696357] flex items-center justify-between shrink-0">
              <span>گنجینه ادبی استودیو ترانه سرای فرخزاد · قابل استفاده در حالت آنلاین و آفلاین</span>
              <button
                type="button"
                onClick={() => setIsSongbookOpen(false)}
                className="text-xs text-[#D4AF37] hover:underline cursor-pointer"
              >
                بازگشت به چت و سرایش
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Literary Work Full Reader Modal (مطالعه کامل اثر شاهنامه و شعر فارسی) */}
      {activeLiteraryWork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-black/90 backdrop-blur-xs"
            onClick={() => setActiveLiteraryWork(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-[#0F121C] border border-[#D4AF37]/60 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Feather className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#F4EFE6]">
                    {activeLiteraryWork.bookTitle}
                  </h3>
                  <p className="text-xs text-[#D4AF37] mt-0.5 font-semibold">
                    {activeLiteraryWork.author} · {activeLiteraryWork.eraLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveLiteraryWork(null)}
                className="p-1.5 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div className="p-3.5 rounded-xl bg-[#151827] border border-[#D4AF37]/30 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 text-[#D4AF37] font-bold">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>راهنمای الگوبرداری در ترانه‌سرایی:</span>
                </div>
                <p className="text-[#C5BFB5] leading-relaxed">
                  {activeLiteraryWork.songwritingGuide}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#141724] border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-[#8E8779] block">وزن و عروض:</span>
                  <span className="font-semibold text-cyan-300">{activeLiteraryWork.poeticMeter}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#141724] border border-white/10 space-y-0.5">
                  <span className="text-[10px] text-[#8E8779] block">الگوی ریتم و حس:</span>
                  <span className="font-semibold text-emerald-300">{activeLiteraryWork.rhythmPattern}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#D4AF37] block">واژگان و تصاویر کلیدی اثر:</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeLiteraryWork.imageryBank.map((img, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#161928] border border-white/10 text-xs text-[#F4EFE6]"
                    >
                      {img}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#D4AF37] block">ابیات و سطرهای برگزیده:</span>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#090B10] border border-white/10 font-poetic text-sm text-[#F4EFE6] leading-loose whitespace-pre-line shadow-inner select-text space-y-2">
                  {activeLiteraryWork.authenticLines.map((line, i) => (
                    <div key={i} className="border-b border-white/5 pb-1.5 last:border-b-0 last:pb-0">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyLiteraryInspiration(activeLiteraryWork)}
                  className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>سرایش ترانه با الگو از این اثر</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      activeLiteraryWork.authenticLines.join('\n'),
                      `lit-${activeLiteraryWork.id}`
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-[#161928] hover:bg-[#20253B] border border-white/10 text-xs font-medium text-[#F4EFE6] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedMap[`lit-${activeLiteraryWork.id}`] ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی ابیات</span>
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveLiteraryWork(null)}
                className="px-3.5 py-2 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#A69F91] text-xs font-medium cursor-pointer transition-colors"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persian Songbook Single Entry Full Reader Modal */}
      {activeSongbookEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <div
            className="fixed inset-0 bg-black/90 backdrop-blur-xs"
            onClick={() => setActiveSongbookEntry(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-[#0F121C] border border-[#D4AF37]/60 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col overflow-hidden">
            {/* Reader Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#F4EFE6] flex items-center gap-2">
                    <span>«{activeSongbookEntry.title}»</span>
                    <span className="text-xs bg-[#D4AF37]/20 text-[#D4AF37] px-2 py-0.5 rounded-full font-semibold">
                      {activeSongbookEntry.lyricist}
                    </span>
                  </h3>
                  <p className="text-xs text-[#8E8779] mt-0.5">
                    با صدای {activeSongbookEntry.singer}
                    {activeSongbookEntry.composer ? ` · آهنگساز: ${activeSongbookEntry.composer}` : ''}
                    {activeSongbookEntry.year ? ` · سال: ${activeSongbookEntry.year}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSongbookEntry(null)}
                className="p-1.5 rounded-lg text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Reader Scrollable Content */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Story Note Card */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#171A29] to-[#121422] border border-[#D4AF37]/35 text-xs text-[#E2DDD3] space-y-1.5 shadow-md">
                <div className="flex items-center gap-1.5 text-[#D4AF37] font-bold">
                  <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>روایت و تحلیل ادبی شاهکار:</span>
                </div>
                <p className="text-[12px] text-[#C5BFB5] leading-relaxed">
                  {activeSongbookEntry.storyNote}
                </p>
              </div>

              {/* Technical / Poetic Specs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {activeSongbookEntry.poeticMeter && (
                  <div className="p-2.5 rounded-xl bg-[#141724] border border-white/10 space-y-0.5">
                    <span className="text-[10px] text-[#8E8779] block">وزن عروضی / ساختار:</span>
                    <span className="text-xs font-semibold text-cyan-300">
                      {activeSongbookEntry.poeticMeter}
                    </span>
                  </div>
                )}
                {activeSongbookEntry.genre && (
                  <div className="p-2.5 rounded-xl bg-[#141724] border border-white/10 space-y-0.5">
                    <span className="text-[10px] text-[#8E8779] block">سبک موسیقی:</span>
                    <span className="text-xs font-semibold text-[#D4AF37]">
                      {activeSongbookEntry.genre}
                    </span>
                  </div>
                )}
                {activeSongbookEntry.dastgahOrKey && (
                  <div className="p-2.5 rounded-xl bg-[#141724] border border-white/10 space-y-0.5">
                    <span className="text-[10px] text-[#8E8779] block">دستگاه / گام:</span>
                    <span className="text-xs font-semibold text-emerald-300">
                      {activeSongbookEntry.dastgahOrKey}
                    </span>
                  </div>
                )}
              </div>

              {/* Full Lyrics Box */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>متن کامل ترانه:</span>
                  </span>
                  <span className="text-[11px] text-[#8E8779]">
                    دوره ادبی: {activeSongbookEntry.eraLabel}
                  </span>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#090B10] border border-white/10 font-poetic text-sm text-[#F4EFE6] leading-loose whitespace-pre-line shadow-inner select-text">
                  {activeSongbookEntry.lyrics}
                </div>
              </div>
            </div>

            {/* Reader Bottom Actions */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleApplySongbookInspiration(activeSongbookEntry)}
                  className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>الهام‌گیری و سرایش در سبک این ترانه‌سرا</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      activeSongbookEntry.lyrics,
                      `sb-read-${activeSongbookEntry.id}`
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-[#161928] hover:bg-[#20253B] border border-white/10 text-xs font-medium text-[#F4EFE6] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedMap[`sb-read-${activeSongbookEntry.id}`] ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی متن ترانه</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadSongbookEntry(activeSongbookEntry)}
                  className="px-3 py-2 rounded-xl bg-[#161928] hover:bg-[#20253B] border border-white/10 text-xs font-medium text-[#D4AF37] flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="دانلود متن ترانه در فایل متنی"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">دانلود فایل</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveSongbookEntry(null)}
                className="px-3.5 py-2 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#A69F91] text-xs font-medium cursor-pointer transition-colors"
              >
                بستن و بازگشت
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Chat Interface */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col h-full overflow-hidden bg-[#090A0F]">
        {/* Header Bar - Locked at Top */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-[#D4AF37]/25 px-3 sm:px-6 flex items-center justify-between gap-2 bg-[#0E1017]/95 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="p-2 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#D4AF37] border border-[#D4AF37]/30 transition-colors cursor-pointer shrink-0"
              title="باز کردن منوی گفتگوها و تنظیمات"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-[#F4EFE6] tracking-tight truncate">
                  ترانه سرای فرخزاد
                </h1>
                <span className="hidden md:inline-block text-[10px] bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/35 px-2 py-0.5 rounded-full font-bold shrink-0">
                  مکتب ادبی فرخزاد · Suno v4 Pro
                </span>
              </div>
              <p className="text-[11px] text-[#8E8779] hidden xs:block truncate max-w-xs sm:max-w-md">
                سبک: <span className="text-[#D4AF37] font-semibold">{activeGenreObj.short}</span> · ساختار: <span className="text-cyan-300 font-semibold">{selectedSongType.split('(')[0].trim()}</span> · حس: <span className="text-emerald-300 font-semibold">{selectedMood.split('(')[0].trim()}</span>
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Active AI Studio Farrokhzad Pill */}
            <div
              className="hidden sm:flex px-2.5 py-1 sm:py-1.5 rounded-xl border text-xs font-semibold items-center gap-1.5 bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40 shadow-xs"
              title="هوش سرایش اختصاصی استودیو فرخزاد - خودکار و فعال"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#D4AF37]" />
              <span>هوش سرایش استودیو فرخزاد</span>
            </div>

            {/* Persian Literary Treasury & Songbook Header Button */}
            <button
              type="button"
              onClick={() => setIsSongbookOpen(true)}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-amber-500/15 via-[#D4AF37]/20 to-amber-500/15 hover:from-amber-500/25 hover:to-[#D4AF37]/30 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              title="گنجینه شاهنامه، شعر فارسی و کتاب ترانه (قابل دسترسی در حالت آنلاین و آفلاین)"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">گنجینه شعر و ترانه</span>
              <span className="min-w-5 h-5 px-1 rounded-full bg-[#D4AF37] text-black text-[10px] font-extrabold flex items-center justify-center">
                {LITERARY_WORKS.length + PERSIAN_SONGBOOK.length}
              </span>
            </button>

            {/* History Archive Quick Access Button */}
            <button
              type="button"
              onClick={() => {
                setDrawerTab('history');
                setIsDrawerOpen(true);
              }}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#161824] hover:bg-[#202336] text-[#D4AF37] border border-[#D4AF37]/35 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="مشاهده تاریخچه ترانه‌های کپی و دانلود شده"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">تاریخچه ترانه‌ها</span>
              {savedSongs.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#D4AF37] text-black text-[10px] font-bold flex items-center justify-center">
                  {savedSongs.length}
                </span>
              )}
            </button>

            {/* New Chat Button */}
            <button
              type="button"
              onClick={handleStartNewChat}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              title="شروع گفتگوی جدید"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">گفتگوی جدید</span>
            </button>
          </div>
        </header>

        {/* Chat Messages Body (Isolated internal scroll so Header & Bottom Bar never move) */}
        <div
          ref={chatScrollContainerRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-6"
        >
          {activeSession.messages.length === 0 ? (
            /* Empty State: Rich Dashboard with Genres & Quick Prompts */
            <div className="max-w-4xl mx-auto py-4 sm:py-8 space-y-6">
              <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] mb-2 shadow-lg">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#F4EFE6]">
                  استودیو ترانه‌سرایی و آهنگسازی هوش مصنوعی
                </h2>
                <p className="text-xs sm:text-sm text-[#A69F91] max-w-xl mx-auto leading-relaxed">
                  تولید ۱۰۰٪ اختصاصی و نامکرر ترانه‌ها در بیش از ۱۱ سبک موسیقی حرفه‌ای (رپ، راک، سنتی، پاپ، دریل، الکترونیک، بندری و...) همراه با پرامپت انگلیسی تخصصی برای Suno AI.
                </p>
              </div>

              {/* Genre Showcase Grid */}
              <div className="p-4 rounded-2xl bg-[#10131F] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    <span>سبک‌های موسیقی قابل انتخاب (برای تنظیم سریع کلیک کنید):</span>
                  </span>
                  <span className="text-[11px] text-[#8E8779]">
                    سبک فعال: <strong className="text-[#F4EFE6]">{activeGenreObj.short}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {GENRE_OPTIONS.map((g) => {
                    const isCurrent = g.label === selectedGenre;
                    const IconComp = g.icon;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setSelectedGenre(g.label);
                          // Auto set matching defaults
                          if (g.id === 'rap' || g.id === 'trap_drill') {
                            setSelectedSongType(SONG_TYPE_OPTIONS[1].label);
                          } else if (g.id === 'sonati') {
                            setSelectedSongType(SONG_TYPE_OPTIONS[2].label);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer flex items-start gap-2 ${
                          isCurrent
                            ? 'bg-[#1C2033] border-[#D4AF37] shadow-md ring-1 ring-[#D4AF37]/40'
                            : 'bg-[#131622] border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg border bg-gradient-to-br ${g.color} shrink-0`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className={`text-xs font-bold block truncate ${isCurrent ? 'text-[#D4AF37]' : 'text-[#F4EFE6]'}`}>
                            {g.short}
                          </span>
                          <span className="text-[10px] text-[#8E8779] block truncate mt-0.5">
                            {g.desc.slice(0, 24)}...
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ready Presets / Quick Prompts Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#D4AF37] flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-400" />
                    <span>نمونه پرامپت‌های آماده چندسبکی (روی هر کدام بزنید فوراً تولید می‌شود):</span>
                  </h3>
                  <span className="text-[11px] text-[#8E8779]">
                    تنوع کامل سبک‌ها
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {QUICK_PROMPTS.map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectQuickPrompt(qp)}
                      className="p-3.5 rounded-xl bg-[#12141F] hover:bg-[#181B2B] border border-white/10 hover:border-[#D4AF37]/50 text-right transition-all cursor-pointer flex flex-col justify-between group shadow-sm hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-[#A69F91] mb-1.5">
                          <span className="bg-[#D4AF37]/15 text-[#D4AF37] px-2 py-0.5 rounded font-semibold border border-[#D4AF37]/30">
                            {qp.genre.split('(')[0]}
                          </span>
                          <span className="text-[#8E8779]">{qp.vocal.split('(')[0]}</span>
                        </div>
                        <h4 className="text-xs font-bold text-[#F4EFE6] group-hover:text-[#D4AF37] transition-colors leading-snug">
                          {qp.title}
                        </h4>
                        <p className="text-[11px] text-[#8E8779] mt-1.5 line-clamp-2 leading-relaxed">
                          {qp.prompt}
                        </p>
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-[#696357]">
                        <span>حس: {qp.mood.split('(')[0]}</span>
                        <span className="text-[#D4AF37] group-hover:underline">سرایش سریع ←</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            activeSession.messages.map((msg, index) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-xl rounded-2xl bg-[#1C202E] border border-white/10 p-4 text-sm text-[#F4EFE6] shadow-sm leading-relaxed">
                      <div className="flex items-center justify-between text-[11px] text-[#8E8779] mb-1.5">
                        <span className="flex items-center gap-1 font-medium text-[#D4AF37]">
                          <User className="w-3 h-3" />
                          شما
                        </span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              }

              // Render Error Card if Provider Failed
              if (msg.error) {
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div className="w-full max-w-2xl rounded-2xl bg-[#1A1215] border border-rose-500/40 p-5 shadow-lg space-y-3">
                      <div className="flex items-center gap-2 text-rose-400 font-bold text-xs sm:text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>خطای ارائه‌دهنده هوش مصنوعی ({msg.failedProvider?.toUpperCase()}):</span>
                      </div>
                      <p className="text-xs text-[#E2D5D5] leading-relaxed">
                        {msg.error}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSendMessage()}
                          className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>تلاش مجدد با هوش استودیو</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              const res = msg.songResult;
              if (!res) return null;

              const prevUserMsg = activeSession.messages[index - 1]?.text || activeSession.title;
              const sourceBadge = getProviderBadge(msg.source);

              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="w-full max-w-3xl rounded-2xl bg-[#10121A] border border-[#D4AF37]/35 overflow-hidden shadow-xl">
                    {/* Bot Message Header */}
                    <div className="p-4 sm:p-5 bg-gradient-to-r from-[#171A26] to-[#10121A] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        {/* Provider Source Badge */}
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${sourceBadge.bg}`}>
                            {sourceBadge.label}
                          </span>
                        </div>

                        {/* Notice Banner */}
                        {msg.warning && (
                          <div className="mb-2.5 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2 text-xs">
                            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="text-[11px] text-[#E2DDD3] leading-relaxed">{msg.warning}</span>
                          </div>
                        )}

                        {/* Song Details Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#D4AF37] font-medium">
                          {res.genre && (
                            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded font-bold">
                              🎵 {res.genre}
                            </span>
                          )}
                          <span className="bg-[#D4AF37]/15 px-2 py-0.5 rounded text-[#D4AF37]">
                            🌐 {res.language}
                          </span>
                          <span className="bg-white/5 px-2 py-0.5 rounded text-[#E2DDD3]">
                            🎤 {res.vocalType}
                          </span>
                          <span className="bg-white/5 px-2 py-0.5 rounded text-[#E2DDD3]">
                            🎭 {res.mood}
                          </span>
                        </div>

                        <h3 className="text-lg sm:text-xl font-bold text-[#F4EFE6] mt-2 font-poetic">
                          {res.title}
                        </h3>

                        {res.composerNote && (
                          <p className="text-xs text-[#A69F91] mt-1.5 leading-relaxed">
                            {res.composerNote}
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#A69F91]">
                          <span className="bg-white/5 px-2 py-0.5 rounded border border-white/10 text-[#D4AF37]">
                            وزن: {res.poeticMeter}
                          </span>
                          <span className="bg-white/5 px-2 py-0.5 rounded border border-white/10 text-[#E2DDD3]">
                            قافیه: {res.rhymeScheme}
                          </span>
                        </div>
                      </div>

                      {/* Header Utility Actions: Manual Edit, AI Edit, Regenerate & Download */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Edit by User (مخاطب) */}
                        <button
                          type="button"
                          onClick={() => handleOpenManualEdit(msg.id, res)}
                          title="ویرایش مستقیم متن ترانه، عنوان و پرامپت توسط شما"
                          className="px-3 py-1.5 rounded-lg bg-[#181C2A] hover:bg-[#22273B] border border-[#D4AF37]/50 text-xs text-[#D4AF37] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>ویرایش دستی ترانه</span>
                        </button>

                        {/* Edit by AI (هوش مصنوعی) */}
                        <button
                          type="button"
                          onClick={() => handleOpenAiEdit(msg.id, res)}
                          title="ویرایش، صیقل قافیه‌ها و بازنویسی ترانه توسط خود هوش مصنوعی"
                          className="px-3 py-1.5 rounded-lg bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/40 text-xs text-purple-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        >
                          <Wand2 className="w-3.5 h-3.5 text-purple-300" />
                          <span>ویرایش با هوش مصنوعی</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSendMessage(`نسخه جدید و کاملاً متفاوت با وزن، فلو و قافیه دیگر بسرای: ${prevUserMsg}`)}
                          title="سرایش یک نسخه جدید و متفاوت برای همین درخواست"
                          className="px-3 py-1.5 rounded-lg bg-[#181C2A] hover:bg-[#22273B] border border-white/10 text-xs text-[#E2DDD3] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span className="hidden sm:inline">نسخه دیگر</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSong(res)}
                          title="دانلود متن ترانه و پرامپت سونو در فایل متنی"
                          className="px-3 py-1.5 rounded-lg bg-[#181C2A] hover:bg-[#22273B] border border-white/10 text-xs text-[#F4EFE6] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">دانلود (.txt)</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 sm:p-6 space-y-6">
                      {/* Rhyme, Meter & Narrative Quality Audit Section (سیستم اعتبارسنجی بک‌اند) */}
                      {res.qualityAudit && (
                        <div className="rounded-xl bg-[#0C0F17] border border-[#D4AF37]/35 p-3.5 sm:p-4 space-y-3 shadow-md">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                                <ShieldCheck className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-bold text-[#F4EFE6] block">
                                  سیستم اعتبارسنجی بک‌اند: قافیه، وزن عروضی و پیوند روایی
                                </span>
                                <span className="text-[10px] text-[#A69F91]">
                                  ارزیابی خودکار و اعتبارسنجی پیش از نهایی‌سازی اثر · {res.qualityAudit.attemptsMade ? `تأییدشده در ${res.qualityAudit.attemptsMade} مرحله بررسی هوشمند` : 'تأییدشده'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  res.qualityAudit.passed
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                    : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                                }`}
                              >
                                {res.qualityAudit.verdict} ({res.qualityAudit.overallScore}٪)
                              </span>
                            </div>
                          </div>

                          {/* Metric Scores Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                            {/* Rhyme Score */}
                            <div className="p-2.5 rounded-lg bg-[#141824] border border-white/5 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-[#8E8779]">دقت قافیه و حروف روی:</span>
                                <span className="font-bold text-[#D4AF37]">{res.qualityAudit.rhymeScore}٪</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-amber-500 to-[#D4AF37] rounded-full"
                                  style={{ width: `${res.qualityAudit.rhymeScore}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-[#6E685C] block">
                                سنجش انتهای ابیات و عدم تکرار ملال‌آور
                              </span>
                            </div>

                            {/* Meter & Prosody Score */}
                            <div className="p-2.5 rounded-lg bg-[#141824] border border-white/5 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-[#8E8779]">وزن و ریتم عروضی:</span>
                                <span className="font-bold text-emerald-400">{res.qualityAudit.meterScore}٪</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full"
                                  style={{ width: `${res.qualityAudit.meterScore}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-[#6E685C] block">
                                توازن هجاها و ریتم متناسب با سبک
                              </span>
                            </div>

                            {/* Narrative & Meaning Score */}
                            <div className="p-2.5 rounded-lg bg-[#141824] border border-white/5 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-[#8E8779]">انسجام منطقی و روایی:</span>
                                <span className="font-bold text-cyan-400">{res.qualityAudit.narrativeScore}٪</span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                                  style={{ width: `${res.qualityAudit.narrativeScore}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-[#6E685C] block">
                                پیوند معنایی آغاز تا فرود ترانه
                              </span>
                            </div>
                          </div>

                          {res.qualityAudit.notes && (
                            <p className="text-[11px] text-[#A69F91] bg-black/30 p-2.5 rounded-lg border border-white/5 leading-relaxed">
                              💡 <strong className="text-[#F4EFE6]">تحلیل کارشناسی سیستم:</strong> {res.qualityAudit.notes}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Box 1: FULL LYRICS with ENGLISH SUNO TAGS & PROMINENT COPY BUTTON */}
                      <div className="rounded-xl bg-[#090B10] border border-white/10 overflow-hidden">
                        <div className="p-3 sm:px-4 sm:py-2.5 bg-[#141724] border-b border-white/10 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#D4AF37]" />
                            <span className="text-xs font-bold text-[#F4EFE6]">
                              متن ترانه همراه با تگ‌های انگلیسی سونو ([Intro], [Verse], [Chorus]...)
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => copyToClipboard(res.lyrics, `lyrics-${msg.id}`, res, false)}
                            className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C354] text-[#090A0F] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                          >
                            {copiedMap[`lyrics-${msg.id}`] ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-950 stroke-[3]" />
                                <span className="text-emerald-950">کپی و در تاریخچه ثبت شد!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-[#090A0F]" />
                                <span>کپی متن ترانه</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="p-4 sm:p-5 overflow-x-auto">
                          <pre
                            dir="rtl"
                            className="font-poetic text-sm sm:text-base text-[#F4EFE6] leading-relaxed whitespace-pre-wrap selection:bg-[#D4AF37]/30"
                          >
                            {res.lyrics}
                          </pre>
                        </div>
                      </div>

                      {/* Box 2: SUNO AI ENGLISH MUSIC PROMPT WITH DEDICATED COPY BUTTON */}
                      <div className="rounded-xl bg-[#090B10] border border-[#D4AF37]/40 overflow-hidden">
                        <div className="p-3 sm:px-4 sm:py-2.5 bg-[#181C2B] border-b border-white/10 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Music className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold text-[#F4EFE6]">
                              پرامپت انگلیسی سونو (Style of Music Prompt for Suno AI)
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => copyToClipboard(res.musicPrompt, `prompt-${msg.id}`, res, true)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                          >
                            {copiedMap[`prompt-${msg.id}`] ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                                <span>کپی و در تاریخچه ذخیره شد!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 text-black" />
                                <span>کپی پرامپت سونو</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="p-4 bg-[#0A0C14] space-y-3">
                          <div
                            dir="ltr"
                            className="p-3 rounded-lg bg-[#111420] border border-white/10 font-mono-code text-xs sm:text-sm text-emerald-300 leading-relaxed select-all"
                          >
                            {res.musicPrompt}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/5 text-xs text-[#A69F91]">
                            <div>
                              <span className="text-[#D4AF37] font-semibold block text-[11px]">
                                ⏱️ Tempo & Key:
                              </span>
                              <span dir="ltr" className="font-mono-code text-[11px] block mt-0.5 text-[#E2DDD3]">
                                {res.tempoAndKey}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#D4AF37] font-semibold block text-[11px]">
                                🎻 Instrumentation:
                              </span>
                              <span dir="ltr" className="font-mono-code text-[11px] block mt-0.5 text-[#E2DDD3]">
                                {res.instrumentation}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#D4AF37] font-semibold block text-[11px]">
                                🚫 Exclude Styles:
                              </span>
                              <span dir="ltr" className="font-mono-code text-[11px] block mt-0.5 text-[#E2DDD3]">
                                {res.excludeStyles}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Loading Animation & Retry State */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-[#11131E] border border-[#D4AF37]/40 p-4 flex flex-col gap-2.5 max-w-lg shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37] animate-spin shrink-0">
                    <Music className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <span className="font-bold text-[#F4EFE6] block">
                      شاعر و آهنگساز هوش مصنوعی (استودیو فرخزاد) در حال سرایش ترانه در سبک «{activeGenreObj.short}» است...
                    </span>
                    <span className="text-[#8E8779]">
                      تنظیم وزن، ریتم، قافیه‌ها، تگ‌های تخصصی انگلیسی سونو و پرامپت اختصاصی موزیک
                    </span>
                  </div>
                </div>

                {retryNotification && (
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2 animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin shrink-0 text-amber-400" />
                    <span className="leading-relaxed font-semibold">{retryNotification}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chatbot Bottom Controls & Input Area */}
        <div className="p-3 sm:p-4 bg-[#0E1017] border-t border-[#D4AF37]/25 shrink-0">
          <div className="max-w-4xl mx-auto space-y-2.5">
            {/* Quick Summary Bar & Toggle */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowOptionsBar(!showOptionsBar)}
                className="text-[11px] text-[#D4AF37] hover:underline flex items-center gap-1.5 cursor-pointer font-semibold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>
                  تنظیمات سبک و آهنگ ({activeGenreObj.short} · {selectedSongType.split('(')[0].trim()}{selectedInstruments.length > 0 ? ` · ${selectedInstruments.length} ساز` : ''} · {selectedTempo.split('(')[0].trim()} · {selectedVocal.split('(')[0]})
                </span>
                <ChevronDown
                  className={`w-3 transformation transition-transform ${
                    showOptionsBar ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A69F91]">
                  <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                  <span>هوش اختصاصی استودیو (خودکار)</span>
                </div>
                <span className="text-[#696357]">|</span>
                <div className="flex items-center gap-1 text-[11px] text-[#A69F91]">
                  <Globe className="w-3 h-3 text-[#D4AF37]" />
                  <span>{selectedLanguages.length.toLocaleString('fa-IR')} زبان</span>
                </div>
              </div>
            </div>

            {/* Compact Horizontal Train-Rail Options Bar (ریل افقی قطاری بدون اشغال صفحه) */}
            {showOptionsBar && (
              <div className="px-2.5 py-2 rounded-xl bg-[#131622] border border-white/10 space-y-1.5 text-xs">
                {/* Row 1: Single-line Category Rail Tabs + Contextual Slim Controls */}
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                  <div className="flex flex-nowrap items-center gap-1 overflow-x-auto scrollbar-none flex-1">
                    {[
                      { id: 'genre', label: `سبک (${activeGenreObj.short})`, icon: Music },
                      { id: 'structure', label: 'ساختار', icon: Layers },
                      {
                        id: 'instruments',
                        label: selectedInstruments.length > 0 ? `سازها (${selectedInstruments.length})` : 'سازها (خودکار)',
                        icon: SlidersHorizontal,
                      },
                      { id: 'tempo', label: 'تمپو', icon: Gauge },
                      { id: 'mood', label: 'حس', icon: Heart },
                      { id: 'vocal', label: 'خواننده', icon: Mic },
                      { id: 'lang', label: `زبان (${selectedLanguages.length})`, icon: Globe },
                    ].map((tab) => {
                      const TabIcon = tab.icon;
                      const isTabActive = activeOptionTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setActiveOptionTab(tab.id as any);
                            if (optionsRailRef.current) optionsRailRef.current.scrollLeft = 0;
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                            isTabActive
                              ? 'bg-[#D4AF37] text-[#090A0F] font-bold shadow-xs'
                              : 'text-[#A69F91] hover:text-[#F4EFE6] hover:bg-white/5'
                          }`}
                        >
                          <TabIcon className="w-3 h-3 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick inline sub-controls for Instruments or Close */}
                  <div className="flex items-center gap-1 shrink-0">
                    {activeOptionTab === 'instruments' && (
                      <div className="hidden sm:flex items-center gap-1">
                        {[
                          { id: 'all', label: 'همه' },
                          { id: 'iranian', label: 'ایرانی' },
                          { id: 'percussion', label: 'کوبه‌ای' },
                          { id: 'western', label: 'غربی' },
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setInstrumentCategoryFilter(cat.id as any)}
                            className={`px-1.5 py-0.5 rounded text-[10px] whitespace-nowrap cursor-pointer ${
                              instrumentCategoryFilter === cat.id
                                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 font-bold'
                                : 'text-[#8E8779] hover:text-[#F4EFE6] bg-white/5'
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                        {selectedInstruments.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedInstruments([])}
                            className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 whitespace-nowrap cursor-pointer"
                          >
                            خودکار
                          </button>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowOptionsBar(false)}
                      className="p-1 rounded-md text-[#8E8779] hover:text-[#F4EFE6] hover:bg-white/5 cursor-pointer"
                      title="بستن نوار ریل گزینه‌ها"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Mobile inline instrument filter strip (single compact row, zero height bloat) */}
                {activeOptionTab === 'instruments' && (
                  <div className="flex sm:hidden items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
                    {[
                      { id: 'all', label: 'همه (۳۰)' },
                      { id: 'iranian', label: 'ایرانی (۱۰)' },
                      { id: 'percussion', label: 'کوبه‌ای (۶)' },
                      { id: 'western', label: 'غربی (۱۴)' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setInstrumentCategoryFilter(cat.id as any)}
                        className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap shrink-0 cursor-pointer ${
                          instrumentCategoryFilter === cat.id
                            ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 font-bold'
                            : 'text-[#8E8779] bg-[#191D2C]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                    {selectedInstruments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedInstruments([])}
                        className="px-2 py-0.5 rounded text-[10px] bg-rose-500/15 text-rose-300 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        پاک کردن ({selectedInstruments.length})
                      </button>
                    )}
                  </div>
                )}

                {/* Row 2: Single-Track Train Rail Container with Arrow Navigation, Drag & Wheel Scroll */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollOptionsRail('prev')}
                    className="w-8 h-10 rounded-lg bg-[#191D2D] hover:bg-[#23283D] border border-white/10 hover:border-[#D4AF37]/50 text-[#D4AF37] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    title="حرکت ریل به راست"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <div
                    ref={optionsRailRef}
                    onWheel={handleRailWheel}
                    onMouseDown={handleRailMouseDown}
                    onMouseMove={handleRailMouseMove}
                    onMouseUp={handleRailMouseUpOrLeave}
                    onMouseLeave={handleRailMouseUpOrLeave}
                    className="flex-1 flex flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth scrollbar-none touch-pan-x select-none py-0.5"
                  >
                    {activeOptionTab === 'genre' &&
                      GENRE_OPTIONS.map((g) => {
                        const isSelected = selectedGenre === g.label;
                        const IconComp = g.icon;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => {
                              if (!railDragRef.current.moved) setSelectedGenre(g.label);
                            }}
                            className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                            title={g.desc}
                          >
                            <IconComp className="w-3.5 h-3.5 shrink-0" />
                            <span>{g.short}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'structure' &&
                      SONG_TYPE_OPTIONS.map((st) => {
                        const isSelected = selectedSongType === st.label;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              if (!railDragRef.current.moved) setSelectedSongType(st.label);
                            }}
                            className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                            title={st.label}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>{st.short}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'instruments' &&
                      INSTRUMENT_OPTIONS.filter((inst) =>
                        instrumentCategoryFilter === 'all' ? true : inst.category === instrumentCategoryFilter
                      ).map((inst) => {
                        const isSelected = selectedInstruments.includes(inst.name);
                        return (
                          <button
                            key={inst.id}
                            type="button"
                            onClick={() => {
                              if (railDragRef.current.moved) return;
                              setSelectedInstruments((prev) =>
                                prev.includes(inst.name)
                                  ? prev.filter((n) => n !== inst.name)
                                  : [...prev, inst.name]
                              );
                            }}
                            className={`h-10 px-3 rounded-xl text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-2 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                            title={`${inst.name} (${inst.englishTag})${inst.desc ? ` — ${inst.desc}` : ''}`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 text-[10px] ${
                                isSelected
                                  ? 'bg-[#090A0F]/20 text-[#090A0F] font-extrabold'
                                  : 'border border-white/20 text-transparent'
                              }`}
                            >
                              ✓
                            </span>
                            <span>{inst.name}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'tempo' &&
                      TEMPO_OPTIONS.map((t) => {
                        const isSelected = selectedTempo === t.label;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              if (!railDragRef.current.moved) setSelectedTempo(t.label);
                            }}
                            className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>{t.short}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'mood' &&
                      MOOD_OPTIONS.map((m) => {
                        const isSelected = selectedMood === m.label;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              if (!railDragRef.current.moved) setSelectedMood(m.label);
                            }}
                            className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>{m.short}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'vocal' &&
                      VOCAL_OPTIONS.map((v) => {
                        const isSelected = selectedVocal === v.label;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              if (!railDragRef.current.moved) setSelectedVocal(v.label);
                            }}
                            className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                              isSelected
                                ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span>{v.short}</span>
                          </button>
                        );
                      })}

                    {activeOptionTab === 'lang' && (
                      <>
                        {availableLanguages.map((lang) => {
                          const isSelected = selectedLanguages.includes(lang);
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => {
                                if (!railDragRef.current.moved) handleToggleLanguage(lang);
                              }}
                              className={`h-10 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer flex items-center gap-1.5 border ${
                                isSelected
                                  ? 'bg-[#D4AF37] text-[#090A0F] border-[#D4AF37] font-bold shadow-sm'
                                  : 'bg-[#1A1D2C] text-[#A69F91] hover:text-[#F4EFE6] border-white/10 hover:border-white/25'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                              <span>{lang}</span>
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => setShowAddCustomLang(!showAddCustomLang)}
                          className="h-10 px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 bg-[#191D2D] text-[#D4AF37] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/15 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>افزودن گویش</span>
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollOptionsRail('next')}
                    className="w-8 h-10 rounded-lg bg-[#191D2D] hover:bg-[#23283D] border border-white/10 hover:border-[#D4AF37]/50 text-[#D4AF37] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    title="حرکت ریل به چپ"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* Inline compact add custom language input when toggled */}
                {activeOptionTab === 'lang' && showAddCustomLang && (
                  <form
                    onSubmit={handleAddCustomLanguage}
                    className="flex items-center gap-1.5 max-w-sm pt-0.5"
                  >
                    <input
                      type="text"
                      value={customLangInput}
                      onChange={(e) => setCustomLangInput(e.target.value)}
                      placeholder="نام گویش (مثلاً: تالشی، لکی، عربی)..."
                      className="flex-1 h-8 px-2.5 rounded-lg bg-[#0E1017] border border-white/15 text-xs text-[#F4EFE6] placeholder-[#696357] focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-lg bg-[#D4AF37] text-[#090A0F] font-bold text-xs hover:bg-[#E5C354] transition-colors cursor-pointer"
                    >
                      افزودن
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-end gap-2 bg-[#12141F] rounded-2xl border border-white/15 focus-within:border-[#D4AF37] p-2 transition-colors shadow-lg"
            >
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={`موضوع یا ایده ترانه را بنویسید (سبک فعلی: ${activeGenreObj.short})...`}
                className="flex-1 bg-transparent border-0 text-sm text-[#F4EFE6] placeholder-[#696357] focus:outline-none resize-none px-2 py-1 leading-relaxed max-h-28"
              />

              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="h-11 px-5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C354] disabled:opacity-40 text-[#090A0F] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-md"
              >
                <span>سرایش</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
