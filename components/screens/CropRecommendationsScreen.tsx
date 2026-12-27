'use client';

import { useState, useEffect } from 'react';
import { T } from '@/lib/tokens';
import Icon from '@/components/ui/Icon';
import { useTranslation } from '@/lib/useTranslation';

const API = 'https://aurafarm-production-1691.up.railway.app';

const BRACKISH_SENSITIVE_IDS = new Set(['RICE', 'SUGARCANE', 'MAIZE', 'CHILI']);

const PROVINCES = [
    { id: 'PUNJAB', name: 'Punjab' },
    { id: 'SINDH', name: 'Sindh' },
    { id: 'KPK', name: 'KPK (Khyber Pakhtunkhwa)' },
    { id: 'BALOCHISTAN', name: 'Balochistan' },
];

const CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
    'Vegetable': { bg: '#E8F5E9', color: '#2E7D32' },
    'Grain': { bg: '#FFF8E1', color: '#F57F17' },
    'Cash Crop': { bg: '#E3F2FD', color: '#1565C0' },
    'Oilseed': { bg: '#FFF3E0', color: '#E65100' },
};

const CATEGORY_KEYS: Record<string, string> = {
    'Vegetable': 'recs_cat_vegetable',
    'Grain': 'recs_cat_grain',
    'Cash Crop': 'recs_cat_cash',
    'Oilseed': 'recs_cat_oilseed',
};

// province -> valid planting months (1-indexed)
const CROP_DATA = [
    {
        id: 'TOMATO', name: 'Tomato', urdu: 'ٹماٹر', emoji: '🍅',
        category: 'Vegetable', duration: '90–120 days', yieldPerAcre: '8–15 tons',
        provinces: { PUNJAB: [2, 3, 7, 8, 9], SINDH: [8, 9, 10, 11, 1], KPK: [2, 3, 4, 10], BALOCHISTAN: [3, 4, 8, 9] },
        note: 'High value crop. Requires disease monitoring and regular irrigation.',
        noteUr: 'اعلیٰ منافع بخش فصل۔ بیماریوں کی نگرانی اور باقاعدہ آبپاشی ضروری ہے۔',
    },
    {
        id: 'WHEAT', name: 'Wheat', urdu: 'گندم', emoji: '🌾',
        category: 'Grain', duration: '120–150 days', yieldPerAcre: '40–55 maunds',
        provinces: { PUNJAB: [10, 11, 12], SINDH: [10, 11, 12], KPK: [10, 11, 12], BALOCHISTAN: [10, 11, 12] },
        note: 'Main Rabi staple crop. Optimal sowing Oct–Nov; late varieties up to mid-December.',
        noteUr: 'ربیع کی اہم ترین فصل۔ بہترین بوائی اکتوبر تا نومبر؛ پچھیتی اقسام وسط دسمبر تک۔',
    },
    {
        id: 'MAIZE', name: 'Maize', urdu: 'مکئی', emoji: '🌽',
        category: 'Grain', duration: '90–110 days', yieldPerAcre: '35–50 maunds',
        provinces: { PUNJAB: [2, 3, 6, 7], SINDH: [2, 3, 7], KPK: [4, 5, 7], BALOCHISTAN: [3, 4, 7] },
        note: 'Spring and Kharif seasons. Needs well-drained soil and 500–700mm quality water.',
        noteUr: 'بہاریہ اور خریف موسم کی فصل۔ اچھی نکاسی والی زمین اور ۵۰۰–۷۰۰ ملی میٹر میٹھا پانی درکار ہے۔',
    },
    {
        id: 'COTTON', name: 'Cotton', urdu: 'کپاس', emoji: '🪴',
        category: 'Cash Crop', duration: '150–180 days', yieldPerAcre: '25–40 maunds',
        provinces: { PUNJAB: [4, 5], SINDH: [3, 4, 5], KPK: [], BALOCHISTAN: [4, 5] },
        note: 'Major cash crop of Punjab and Sindh. Thrives in hot climate with moderate salinity tolerance.',
        noteUr: 'پنجاب اور سندھ کی اہم نقد آور فصل۔ گرم موسم کے لیے موزوں اور درمیانی نمکیات برداشت کرتی ہے۔',
    },
    {
        id: 'WATERMELON', name: 'Watermelon', urdu: 'تربوز', emoji: '🍉',
        category: 'Vegetable', duration: '80–100 days', yieldPerAcre: '8–15 tons',
        provinces: { PUNJAB: [2, 3, 4], SINDH: [1, 2, 3], KPK: [3, 4], BALOCHISTAN: [3, 4, 5] },
        note: 'Fast summer cash vegetable. Thrives in hot dry climate and sandy-loam soils.',
        noteUr: 'گرمیوں کی تیز منافع بخش فصل۔ گرم خشک موسم اور ریتلی میرا زمین میں بہترین پیداوار دیتی ہے۔',
    },
    {
        id: 'RICE', name: 'Rice', urdu: 'چاول', emoji: '🌾',
        category: 'Grain', duration: '120–150 days', yieldPerAcre: '25–40 maunds',
        provinces: { PUNJAB: [6, 7], SINDH: [6, 7], KPK: [5, 6], BALOCHISTAN: [6] },
        note: 'Kharif crop with high water requirement — suited strictly to canal-irrigated belts.',
        noteUr: 'خریف کی زیادہ پانی مانگنے والی فصل — صرف نہری پانی والے علاقوں کے لیے موزوں۔',
    },
    {
        id: 'POTATO', name: 'Potato', urdu: 'آلو', emoji: '🥔',
        category: 'Vegetable', duration: '70–100 days', yieldPerAcre: '6–10 tons',
        provinces: { PUNJAB: [9, 10, 11, 1, 2], SINDH: [10, 11, 12], KPK: [1, 2, 3, 9], BALOCHISTAN: [1, 2, 3] },
        note: 'Cool-weather high-yield tuber. Autumn and spring crops possible across Punjab and KPK.',
        noteUr: 'ٹھنڈے موسم کی زیادہ پیداوار دینے والی فصل۔ پنجاب اور خیبر پختونخوا میں خزاں اور بہار دونوں موسموں میں کاشت ممکن۔',
    },
    {
        id: 'ONION', name: 'Onion', urdu: 'پیاز', emoji: '🧅',
        category: 'Vegetable', duration: '100–120 days', yieldPerAcre: '5–8 tons',
        provinces: { PUNJAB: [10, 11, 12], SINDH: [9, 10, 11, 12], KPK: [3, 4, 10, 11], BALOCHISTAN: [9, 10, 11] },
        note: 'High market demand with good storage life. Key Rabi crop across Sindh, Balochistan, and Punjab.',
        noteUr: 'منڈی میں زیادہ مانگ اور ذخیرہ کرنے کی اچھی صلاحیت۔ سندھ، بلوچستان اور پنجاب کی اہم فصل۔',
    },
    {
        id: 'CHILI', name: 'Chili', urdu: 'مرچ', emoji: '🌶️',
        category: 'Vegetable', duration: '90–120 days', yieldPerAcre: '3–6 tons',
        provinces: { PUNJAB: [2, 3], SINDH: [1, 2, 8], KPK: [3, 4], BALOCHISTAN: [3, 4] },
        note: 'High-value spice crop (Kunri/Sindh belt). Needs warm weather, good drainage, and low-salinity water.',
        noteUr: 'اعلیٰ قیمت مصالحہ فصل۔ گرم موسم، بہترین نکاسی آب اور کم نمکیات والا پانی ضروری ہے۔',
    },
    {
        id: 'SUGARCANE', name: 'Sugarcane', urdu: 'گنا', emoji: '🎋',
        category: 'Cash Crop', duration: '12–14 months', yieldPerAcre: '40–60 tons',
        provinces: { PUNJAB: [2, 3, 9], SINDH: [1, 2, 9, 10], KPK: [2, 3, 9], BALOCHISTAN: [] },
        note: 'Spring (Feb–Mar) and autumn (Sep) planting. Very high water requirement with mill purchase support.',
        noteUr: 'بہاریہ (فروری–مارچ) اور ستمبر کاشت۔ بہت زیادہ میٹھے پانی کی ضرورت اور شوگر مل خریداری کی سہولت۔',
    },
    {
        id: 'MUSTARD', name: 'Mustard / Canola', urdu: 'سرسوں / کینولا', emoji: '🌼',
        category: 'Oilseed', duration: '110–130 days', yieldPerAcre: '18–28 maunds',
        provinces: { PUNJAB: [9, 10, 11], SINDH: [9, 10, 11], KPK: [9, 10, 11], BALOCHISTAN: [9, 10, 11] },
        note: 'Low-water, salt-tolerant Rabi oilseed crop. Ideal rotation crop on tubewell or rainfed land.',
        noteUr: 'کم پانی اور نمکیات برداشت کرنے والی ربیع تیلدار فصل۔ ٹیوب ویل اور بارانی زمین کے لیے بہترین۔',
    },
    {
        id: 'OKRA', name: 'Okra (Bhindi)', urdu: 'بھنڈی', emoji: '🌿',
        category: 'Vegetable', duration: '60–90 days', yieldPerAcre: '4–7 tons',
        provinces: { PUNJAB: [2, 3, 4, 5, 6, 7], SINDH: [2, 3, 4, 5, 6, 7], KPK: [3, 4, 5, 6, 7, 8], BALOCHISTAN: [3, 4, 5, 6, 7] },
        note: 'Heat-tolerant fast-picking summer vegetable providing steady cash flow every 2–3 days.',
        noteUr: 'گرمی برداشت کرنے والی تیز تڑائی کی سبزی جو ہر ۲–۳ دن بعد مسلسل نقد آمدنی دیتی ہے۔',
    },
    {
        id: 'SUNFLOWER', name: 'Sunflower', urdu: 'سورج مکھی', emoji: '🌻',
        category: 'Oilseed', duration: '95–115 days', yieldPerAcre: '22–32 maunds',
        provinces: { PUNJAB: [1, 2, 8], SINDH: [1, 2, 8], KPK: [1, 2, 8], BALOCHISTAN: [1, 2, 8] },
        note: 'Short-duration spring and late-summer oilseed with moderate drought and salinity tolerance.',
        noteUr: 'مختصر مدت کی بہاریہ اور اگست تیلدار فصل جو کم پانی اور درمیانی نمکیات برداشت کر لیتی ہے۔',
    },
];

function CropCard({
    crop,
    muted = false,
    showBrackishWarning = false,
}: {
    crop: any;
    muted?: boolean;
    showBrackishWarning?: boolean;
}) {
    const { t, isUrdu } = useTranslation();
    const catStyle = CATEGORY_COLORS[crop.category] || { bg: T.surface, color: T.muted };
    const catLabel = t(CATEGORY_KEYS[crop.category] || crop.category);

    return (
        <div style={{
            background: muted ? '#FAFAFA' : T.surface,
            border: `1px solid ${T.border}`,
            borderRadius: 16,
            padding: '16px',
            opacity: muted ? 0.7 : 1,
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: T.text }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <Icon name="crop" size={18} color={T.green700} /> {isUrdu ? crop.urdu : crop.name}
                        </span>
                    </div>
                    <div style={{ fontSize: 13, color: T.muted, marginTop: 2 }}>{isUrdu ? crop.name : crop.urdu}</div>
                </div>
                <span style={{
                    background: catStyle.bg, color: catStyle.color,
                    fontSize: 11, fontWeight: 600,
                    padding: '4px 10px', borderRadius: 8,
                }}>
                    {catLabel}
                </span>
            </div>

            <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                <div>
                    <div style={{ fontSize: 11, color: T.muted }}>{t('recs_duration')}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{crop.duration}</div>
                </div>
                <div>
                    <div style={{ fontSize: 11, color: T.muted }}>{t('recs_yield')}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{crop.yieldPerAcre}</div>
                </div>
            </div>

            {showBrackishWarning && (
                <div style={{
                    background: '#FFF3E0',
                    border: '1px solid #FFB74D',
                    color: '#E65100',
                    borderRadius: 10,
                    padding: '8px 10px',
                    marginTop: 10,
                    fontSize: 12,
                    fontWeight: 600,
                    lineHeight: 1.45,
                }}>
                    {t('recs_brackish_warn')}
                </div>
            )}

            <div style={{
                marginTop: 12, fontSize: 12, color: T.muted,
                lineHeight: 1.6, borderTop: `1px solid ${T.border}`, paddingTop: 10,
            }}>
                {isUrdu ? (crop.noteUr || crop.note) : crop.note}
            </div>
        </div>
    );
}

function normalizeProvinceKey(raw: string | null): string {
    const p = (raw || '').trim().toUpperCase();
    if (p.includes('SINDH')) return 'SINDH';
    if (p.includes('BALOCHISTAN')) return 'BALOCHISTAN';
    if (p.includes('KPK') || p.includes('KHYBER')) return 'KPK';
    return 'PUNJAB';
}

export default function CropRecommendationsScreen({ navigate }: { navigate: (s: string) => void }) {
    const { t } = useTranslation();
    const currentMonth = new Date().getMonth() + 1;
    const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
    const [province, setProvince] = useState(() =>
        normalizeProvinceKey(localStorage.getItem('farmerProvince'))
    );
    const [plots, setPlots] = useState<any[]>([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const farmerId = localStorage.getItem('farmerId');
        if (!token || !farmerId) return;

        async function loadPlots() {
            try {
                const res = await fetch(`${API}/api/farm-plots/farmer/${farmerId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) setPlots(data);
                }
            } catch {
                // Ignore network errors — crop recommendations still render offline
            }
        }
        loadPlots();
    }, []);

    const provincePlots = plots.filter(
        (p: any) => !p.province || normalizeProvinceKey(p.province) === province
    );
    const relevantPlots = provincePlots.length > 0 ? provincePlots : plots;
    const hasBrackishPlot = relevantPlots.some(
        (p: any) => p.irrigationSourceId === 'BRACKISH' || Boolean(p.irrigationSource?.mopProhibited)
    );

    const recommended = CROP_DATA.filter(crop =>
        ((crop.provinces as any)[province] || []).includes(currentMonth)
    );

    const upcoming = CROP_DATA.filter(crop => {
        const months = (crop.provinces as any)[province] || [];
        return !months.includes(currentMonth) && months.includes(nextMonth);
    });

    const currentMonthName = t(`month_${currentMonth}`);
    const nextMonthName = t(`month_${nextMonth}`);
    const provinceName = PROVINCES.find(p => p.id === province)?.name || province;

    return (
        <div style={{ flex: 1, overflowY: 'auto' }}>

            {/* Header */}
            <div style={{
                background: `linear-gradient(160deg, ${T.green900} 0%, ${T.green700} 100%)`,
                padding: '20px 20px 28px',
                color: 'white',
            }}>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{t('recs_title')}</div>
                <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                    {t('recs_best', { month: currentMonthName })}
                </div>
            </div>

            <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Province selector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 13, fontWeight: 500, color: T.muted }}>{t('recs_your_province')}</label>
                    <select
                        value={province}
                        onChange={e => setProvince(e.target.value)}
                        style={{
                            padding: '13px 14px', fontSize: 15,
                            border: `1.5px solid ${T.border}`, borderRadius: 12,
                            outline: 'none', background: T.surface, color: T.text,
                        }}
                    >
                        {PROVINCES.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>

                {/* Plant now */}
                <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>
                    {t('recs_plant_now', { month: currentMonthName })}
                </div>

                {recommended.length === 0 ? (
                    <div style={{
                        background: T.surface, border: `1px solid ${T.border}`,
                        borderRadius: 14, padding: '24px 16px',
                        textAlign: 'center', color: T.muted, fontSize: 13,
                    }}>
                        {t('recs_none', { province: provinceName })}
                    </div>
                ) : (
                    recommended.map(crop => (
                        <CropCard
                            key={crop.id}
                            crop={crop}
                            showBrackishWarning={hasBrackishPlot && BRACKISH_SENSITIVE_IDS.has(crop.id)}
                        />
                    ))
                )}

                {/* Upcoming next month */}
                {upcoming.length > 0 && (
                    <>
                        <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginTop: 4 }}>
                            {t('recs_coming', { month: nextMonthName })}
                        </div>
                        {upcoming.map(crop => (
                            <CropCard
                                key={crop.id}
                                crop={crop}
                                muted
                                showBrackishWarning={hasBrackishPlot && BRACKISH_SENSITIVE_IDS.has(crop.id)}
                            />
                        ))}
                    </>
                )}

            </div>
        </div>
    );
}
