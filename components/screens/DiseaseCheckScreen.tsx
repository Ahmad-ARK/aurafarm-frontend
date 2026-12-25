'use client';

import { useState, useRef, useEffect } from 'react';
import { T } from '@/lib/tokens';
import Icon from '@/components/ui/Icon';
import { useTranslation } from '@/lib/useTranslation';
import { API } from '@/lib/api';

type DiseaseEntry = {
    en: string;
    urdu: string;
    pathogen: string;
    cure: boolean;
    actionUr: string;
    actionEn: string;
};

const DISEASE_INFO: Record<string, DiseaseEntry> = {
    'Bacterial spot': {
        en: 'Bacterial Spot',
        urdu: 'بیکٹیریائی دھبے',
        pathogen: 'Bacterial',
        cure: true,
        actionUr: 'کاپر پر مبنی دوائی (Kocide یا Funguran OH) لگائیں۔ اوپر سے پانی دینا بند کریں۔ متاثرہ پتے ہٹا دیں۔ اگلی فصل میں کراپ روٹیشن کریں۔',
        actionEn: 'Apply a copper-based bactericide (Kocide or Funguran OH). Stop overhead irrigation, remove infected leaves, and rotate crops next season.',
    },
    'Bacterial wilt': {
        en: 'Bacterial Wilt',
        urdu: 'بیکٹیریائی مرجھاؤ',
        pathogen: 'Bacterial',
        cure: false,
        actionUr: 'متاثرہ پودے فوراً نکال کر جلا دیں، کمپوسٹ نہ بنائیں۔ اوزار ۱۰٪ بلیچ سے صاف کریں۔ پانی کی نکاسی بہتر بنائیں اور ۳ سال تک ٹماٹر/آلو/مرچ نہ لگائیں۔',
        actionEn: 'Remove and burn wilted plants immediately (do not compost). Disinfect tools with 10% bleach, improve drainage, and rotate away from Solanaceae for 3 years.',
    },
    'Early blight': {
        en: 'Early Blight',
        urdu: 'اگیتا جھلساؤ',
        pathogen: 'Fungal',
        cure: true,
        actionUr: 'مینکوزیب (Dithane M-45) یا Daconil ہر ۷ تا ۱۰ دن میں لگائیں۔ نیچے کے متاثرہ پتے ہٹا دیں۔ پودوں کے درمیان ہوا کا گزر یقینی بنائیں۔',
        actionEn: 'Spray Mancozeb (Dithane M-45, 2.5 g/L) or Chlorothalonil (Daconil, 2.0 g/L) every 7–10 days. Remove infected lower leaves and improve canopy airflow.',
    },
    'Late blight': {
        en: 'Late Blight',
        urdu: 'پچھیتا جھلساؤ',
        pathogen: 'Fungal',
        cure: false,
        actionUr: 'فوری طور پر Ridomil Gold یا Funguran لگائیں۔ تمام متاثرہ حصے نکال کر جلا دیں۔ پتوں کو گیلا نہ ہونے دیں۔ یہ بیماری بہت تیزی سے پھیلتی ہے — فوری اقدام کریں۔',
        actionEn: 'Spray Metalaxyl + Mancozeb (Ridomil Gold MZ, 2.5 g/L) immediately. Bag and destroy blighted foliage and keep leaves dry — Late Blight spreads rapidly.',
    },
    'Leaf mold': {
        en: 'Leaf Mold',
        urdu: 'پتے کی پھپھوندی',
        pathogen: 'Fungal',
        cure: true,
        actionUr: 'ہوا کی آمدورفت بہتر بنائیں اور نمی ۸۵٪ سے کم رکھیں۔ Dithane M-45 یا Blue Shield لگائیں۔ متاثرہ پتے توڑ کر تلف کریں۔',
        actionEn: 'Increase ventilation and keep humidity below 85%. Spray Mancozeb (Dithane M-45) or copper oxychloride (Blue Shield) and remove infected leaves.',
    },
    'Powdery mildew': {
        en: 'Powdery Mildew',
        urdu: 'سفید چورن',
        pathogen: 'Fungal',
        cure: true,
        actionUr: 'سلفر 80WP (۳ گرام فی لیٹر — ۳۵°C سے اوپر نہ لگائیں) یا Myclobutanil / Hexaconazole ہر ۱۰ دن بعد سپرے کریں۔ ہوا کی آمدورفت بہتر رکھیں۔',
        actionEn: 'Spray Sulphur 80WP (3.0 g/L — avoid above 35°C) or Myclobutanil / Hexaconazole every 10 days and keep canopy well-ventilated.',
    },
    'Septoria leaf spot': {
        en: 'Septoria Leaf Spot',
        urdu: 'سیپٹوریا دھبے',
        pathogen: 'Fungal',
        cure: true,
        actionUr: 'Dithane M-45 لگائیں۔ نیچے کے متاثرہ پتے فوری ہٹائیں۔ پودوں کی جڑوں پر مٹی چڑھائیں تاکہ چھینٹے نہ پڑیں۔ گیلے پودوں میں کام نہ کریں۔',
        actionEn: 'Apply Mancozeb (Dithane M-45). Promptly remove lower spotted leaves, mulch soil to prevent splash, and avoid working in wet foliage.',
    },
    'Spider mites': {
        en: 'Spider Mites',
        urdu: 'سُرخ مکڑی',
        pathogen: 'Pest',
        cure: true,
        actionUr: 'Vertimec یا نیم آئل کا محلول پتوں کے نیچے اچھی طرح لگائیں۔ پودوں کے قریب نمی بڑھائیں۔ بہت زیادہ متاثرہ پتے ہٹا دیں۔ ہر ہفتے دہرائیں۔',
        actionEn: 'Spray Abamectin (Vertimec) or neem oil thoroughly under leaf surfaces. Reduce dust/heat stress, remove heavily infested leaves, and repeat weekly.',
    },
    'Target spot': {
        en: 'Target Spot',
        urdu: 'ہدف دھبہ',
        pathogen: 'Fungal',
        cure: true,
        actionUr: 'Amistar (ازوکسی سٹروبن) یا Dithane M-45 لگائیں۔ متاثرہ پتے ہٹائیں۔ ہوا کا گزر یقینی بنائیں۔ اوپر سے پانی دینا بند کریں۔',
        actionEn: 'Apply Azoxystrobin (Amistar, 1.0 mL/L) or Mancozeb (Dithane M-45). Remove affected leaves, improve airflow, and avoid overhead watering.',
    },
    'Mosaic virus': {
        en: 'Mosaic Virus',
        urdu: 'موزیک وائرس',
        pathogen: 'Viral',
        cure: false,
        actionUr: 'متاثرہ پودے فوری نکال کر جلا دیں۔ وائرس پھیلانے والے ایفڈز کے لیے Confidor لگائیں۔ اوزار صاف اور جراثیم سے پاک کریں۔ اگلی فصل میں مزاحم قسم لگائیں۔',
        actionEn: 'Remove and burn infected plants immediately. Control aphid vectors with Imidacloprid (Confidor), disinfect tools, and plant resistant varieties next season.',
    },
    'Yellow leaf curl virus': {
        en: 'Yellow Leaf Curl Virus',
        urdu: 'پیلا پتہ موڑ وائرس',
        pathogen: 'Viral',
        cure: false,
        actionUr: 'متاثرہ پودے فوری نکال کر جلا دیں۔ سفید مکھی کے لیے Confidor یا Admire لگائیں۔ پیلے چپکنے والے کارڈ لگائیں۔ اگلی فصل میں مزاحم قسم استعمال کریں۔',
        actionEn: 'Remove and burn infected plants immediately. Spray Imidacloprid (Confidor/Admire) for whitefly, install 10 yellow sticky traps/acre, and use resistant hybrids.',
    },
    'Blossom end rot': {
        en: 'Blossom End Rot',
        urdu: 'پھول سڑن',
        pathogen: 'Physiological',
        cure: true,
        actionUr: 'پھل بنتے وقت ہر ۷ تا ۱۰ دن بعد CaCl₂ (۰.۳ تا ۰.۵٪) کا فولیئر سپرے کریں۔ آبپاشی باقاعدہ رکھیں تاکہ نمی کم زیادہ نہ ہو اور CAN کھاد استعمال کریں۔',
        actionEn: 'Apply foliar Calcium Chloride (0.3–0.5%) every 7–10 days during fruit set, maintain consistent irrigation, and use CAN as the Stage-2 nitrogen source.',
    },
    'Healthy': {
        en: 'Healthy',
        urdu: 'صحت مند',
        pathogen: '',
        cure: true,
        actionUr: 'کوئی علاج ضروری نہیں۔ پودا صحت مند نظر آ رہا ہے۔ باقاعدہ نگرانی جاری رکھیں۔',
        actionEn: 'No treatment needed. The leaf looks healthy — continue regular field scouting and balanced irrigation.',
    },
};

const FUZZY_MATCHERS: Array<{ pattern: string; key: string }> = [
    { pattern: 'spider mite', key: 'Spider mites' },
    { pattern: 'two spotted', key: 'Spider mites' },
    { pattern: 'yellow leaf curl', key: 'Yellow leaf curl virus' },
    { pattern: 'tylcv', key: 'Yellow leaf curl virus' },
    { pattern: 'tolcv', key: 'Yellow leaf curl virus' },
    { pattern: 'mosaic', key: 'Mosaic virus' },
    { pattern: 'septoria', key: 'Septoria leaf spot' },
    { pattern: 'target spot', key: 'Target spot' },
    { pattern: 'leaf mold', key: 'Leaf mold' },
    { pattern: 'bacterial spot', key: 'Bacterial spot' },
    { pattern: 'bacterial wilt', key: 'Bacterial wilt' },
    { pattern: 'powdery mildew', key: 'Powdery mildew' },
    { pattern: 'blossom end rot', key: 'Blossom end rot' },
    { pattern: 'early blight', key: 'Early blight' },
    { pattern: 'late blight', key: 'Late blight' },
    { pattern: 'healthy', key: 'Healthy' },
];

function getDiseaseInfo(prediction: string): DiseaseEntry | null {
    if (DISEASE_INFO[prediction]) return DISEASE_INFO[prediction];
    const normalized = prediction
        .toLowerCase()
        .replace(/^tomato[_\-\s]*/i, '')
        .replace(/[_\-]+/g, ' ')
        .replace(/[()]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const exact = Object.keys(DISEASE_INFO).find(k => k.toLowerCase() === normalized);
    if (exact) return DISEASE_INFO[exact];

    const fuzzy = FUZZY_MATCHERS.find(m => normalized.includes(m.pattern));
    return fuzzy ? DISEASE_INFO[fuzzy.key] : null;
}

const ABSTAIN_THRESHOLD = 60;
const LOW_CONF_THRESHOLD = 75;

function checkLikelyLeafImage(dataUrl: string): Promise<boolean> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            try {
                const size = 64;
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');
                if (!ctx) return resolve(true);
                ctx.drawImage(img, 0, 0, size, size);
                const { data } = ctx.getImageData(0, 0, size, size);
                const total = size * size;
                let foliageCount = 0;
                let sumR = 0, sumRSq = 0;
                let sumG = 0, sumGSq = 0;
                let sumB = 0, sumBSq = 0;

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    sumR += r; sumRSq += r * r;
                    sumG += g; sumGSq += g * g;
                    sumB += b; sumBSq += b * b;

                    const max = Math.max(r, g, b);
                    const min = Math.min(r, g, b);
                    const delta = max - min;
                    const v = max / 255;
                    const s = max === 0 ? 0 : delta / max;

                    let h = 0;
                    if (delta !== 0) {
                        if (max === r) h = ((g - b) / delta) % 6;
                        else if (max === g) h = (b - r) / delta + 2;
                        else h = (r - g) / delta + 4;
                        h *= 60;
                        if (h < 0) h += 360;
                    }

                    // Plant foliage hue: chlorotic yellow-green (45°) through dark green (170°)
                    if (v >= 0.12 && s >= 0.15 && h >= 45 && h <= 170) {
                        foliageCount++;
                    }
                }

                const stdR = Math.sqrt(Math.max(0, sumRSq / total - Math.pow(sumR / total, 2)));
                const stdG = Math.sqrt(Math.max(0, sumGSq / total - Math.pow(sumG / total, 2)));
                const stdB = Math.sqrt(Math.max(0, sumBSq / total - Math.pow(sumB / total, 2)));
                const maxStdDev = Math.max(stdR, stdG, stdB);
                resolve(foliageCount / total >= 0.05 && maxStdDev >= 3);
            } catch {
                resolve(true);
            }
        };
        img.onerror = () => resolve(true);
        img.src = dataUrl;
    });
}

type LeafScan = {
    id: string;
    prediction: string;
    confidence: number;
    scannedAt: string;
};

type Props = {
    cycleId?: string;
    navigate: (s: string) => void;
};

export default function DiseaseCheckScreen({ cycleId, navigate }: Props) {
    const { t, lang } = useTranslation();
    const showUrdu = lang !== 'en';

    const [image, setImage] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [result, setResult] = useState<{ prediction: string; confidence: number; abstained?: boolean } | null>(null);
    const [notLeaf, setNotLeaf] = useState(false);
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const [history, setHistory] = useState<LeafScan[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!cycleId) return;
        setLoadingHistory(true);
        const token = localStorage.getItem('token') || '';
        fetch(`${API}/api/disease/scans/${cycleId}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => r.json())
            .then(data => { if (Array.isArray(data)) setHistory(data); })
            .catch(() => {})
            .finally(() => setLoadingHistory(false));
    }, [cycleId]);

    function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setResult(null);
        setNotLeaf(false);
        setError('');
        const reader = new FileReader();
        reader.onload = (ev) => setImage(ev.target?.result as string);
        reader.readAsDataURL(file);
    }

    async function handleScan() {
        if (!imageFile) return;
        setScanning(true);
        setNotLeaf(false);
        setError('');

        const looksLikeLeaf = image ? await checkLikelyLeafImage(image) : true;
        if (!looksLikeLeaf) {
            setNotLeaf(true);
            setScanning(false);
            return;
        }

        const formData = new FormData();
        formData.append('file', imageFile);
        if (cycleId) formData.append('cycleId', cycleId);

        try {
            const token = localStorage.getItem('token') || '';
            const res = await fetch(`${API}/api/disease/predict`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            if (!res.ok) throw new Error('API error');
            const data = await res.json();
            const isAbstained = Boolean(data.abstained || Number(data.confidence) < ABSTAIN_THRESHOLD);
            setResult({ ...data, abstained: isAbstained });

            // Only add confident (non-abstained) scans to local history
            if (cycleId && !isAbstained) {
                const newScan: LeafScan = {
                    id: Date.now().toString(),
                    prediction: data.prediction,
                    confidence: Number(data.confidence),
                    scannedAt: new Date().toISOString(),
                };
                setHistory(prev => [newScan, ...prev]);
            }
        } catch {
            setError(t('disease_error'));
        }
        setScanning(false);
    }

    function handleReset() {
        setImage(null);
        setImageFile(null);
        setResult(null);
        setNotLeaf(false);
        setError('');
        setTimeout(() => inputRef.current?.click(), 100);
    }

    const isAbstained = Boolean(result && (result.abstained || result.confidence < ABSTAIN_THRESHOLD));
    const isLowConfidence = Boolean(result && !isAbstained && result.confidence < LOW_CONF_THRESHOLD);
    const diseaseInfo = result && !isAbstained ? getDiseaseInfo(result.prediction) : null;
    const isHealthy = Boolean(result && !isAbstained && result.prediction.toLowerCase().includes('healthy'));

    return (
        <div style={{ flex: 1, overflowY: 'auto' }}>

            {/* Header */}
            <div style={{
                background: `linear-gradient(160deg, ${T.green900} 0%, ${T.green700} 100%)`,
                padding: '20px 20px 28px',
                color: 'white',
            }}>
                <div style={{ fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon name="search" size={20} color="white" /> {t('disease_title')}
                </div>
                <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                    {cycleId ? t('disease_saved_cycle') : t('disease_general')}
                </div>
            </div>

            <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Upload area */}
                <div
                    onClick={() => !result && inputRef.current?.click()}
                    style={{
                        border: `2px dashed ${image ? 'transparent' : T.border}`,
                        borderRadius: 16,
                        padding: image ? 0 : '40px 20px',
                        textAlign: 'center',
                        cursor: result ? 'default' : 'pointer',
                        overflow: 'hidden',
                        background: T.surface,
                    }}
                >
                    {image ? (
                        <img
                            src={image}
                            alt="leaf"
                            style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 16 }}
                        />
                    ) : (
                        <>
                            <div style={{ marginBottom: 12 }}><Icon name="camera" size={40} color={T.muted} /></div>
                            <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>
                                {t('disease_tap')}
                            </div>
                            <div style={{ fontSize: 12, color: T.muted, marginTop: 6 }}>
                                {t('disease_clear')}
                            </div>
                        </>
                    )}
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    style={{ display: 'none' }}
                    onChange={handleImageSelect}
                />

                {/* Scan button */}
                {image && !result && !notLeaf && (
                    <button
                        onClick={handleScan}
                        disabled={scanning}
                        style={{
                            background: scanning ? T.muted : T.green800,
                            color: 'white',
                            border: 'none',
                            borderRadius: 14,
                            padding: '14px 20px',
                            fontSize: 15,
                            fontWeight: 600,
                            cursor: scanning ? 'not-allowed' : 'pointer',
                            width: '100%',
                        }}
                    >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                            <Icon name={scanning ? 'refresh' : 'search'} size={16} color="white" />
                            {scanning ? t('disease_analyzing') : t('disease_scan')}
                        </span>
                    </button>
                )}

                {error && (
                    <div style={{
                        background: '#FFEBEE',
                        border: '1px solid #FFCDD2',
                        borderRadius: 10,
                        padding: '10px 14px',
                        fontSize: 13,
                        color: '#C62828',
                    }}>
                        {error}
                    </div>
                )}

                {/* Non-leaf image rejected before ML inference */}
                {notLeaf && (
                    <>
                        <div style={{
                            background: '#FFF8E1',
                            border: '1.5px solid #FFB74D',
                            borderRadius: 16,
                            padding: '16px',
                        }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: '#E65100', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Icon name="alert" size={18} color="#E65100" />
                                {t('disease_not_leaf_title')}
                            </div>
                            <div style={{ fontSize: 13, color: '#795548', lineHeight: 1.6 }}>
                                {t('disease_not_leaf_msg')}
                            </div>
                        </div>

                        <button
                            onClick={handleReset}
                            style={{
                                background: T.green800,
                                color: 'white',
                                border: 'none',
                                borderRadius: 12,
                                padding: '12px 20px',
                                fontSize: 14,
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%',
                            }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Icon name="camera" size={15} color="white" /> {t('disease_scan_another')}
                            </span>
                        </button>
                    </>
                )}

                {/* Abstained (< 60% confidence) — refuse to prescribe chemicals */}
                {result && isAbstained && (
                    <>
                        <div style={{
                            background: '#FFF8E1',
                            border: '1.5px solid #FFB74D',
                            borderRadius: 16,
                            padding: '16px',
                        }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: '#E65100', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Icon name="alert" size={18} color="#E65100" />
                                {t('disease_uncertain_title')}
                            </div>
                            <div style={{ fontSize: 13, color: '#795548', lineHeight: 1.6 }}>
                                {t('disease_uncertain_msg', { pct: result.confidence.toFixed(1) })}
                            </div>
                        </div>

                        <button
                            onClick={handleReset}
                            style={{
                                background: T.green800,
                                color: 'white',
                                border: 'none',
                                borderRadius: 12,
                                padding: '12px 20px',
                                fontSize: 14,
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%',
                            }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Icon name="camera" size={15} color="white" /> {t('disease_scan_another')}
                            </span>
                        </button>
                    </>
                )}

                {/* Low confidence warning (50%–69.9%) */}
                {isLowConfidence && result && (
                    <div style={{
                        background: '#FFF8E1',
                        border: '1px solid #FFD54F',
                        borderRadius: 12,
                        padding: '12px 14px',
                        fontSize: 13,
                        color: '#F57F17',
                    }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Icon name="alert" size={14} color="#F57F17" />
                            {t('disease_low_conf', { pct: result.confidence.toFixed(1) })}
                        </span>
                    </div>
                )}

                {/* Result card (only when confidence >= 50%) */}
                {result && !isAbstained && (
                    <>
                        <div style={{
                            background: isHealthy ? T.green50 : '#FFF3E0',
                            border: `1.5px solid ${isHealthy ? T.green100 : '#FFB74D'}`,
                            borderRadius: 16,
                            padding: '16px',
                        }}>
                            {/* Disease name + confidence */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                <div>
                                    <div style={{ fontSize: 11, color: T.muted, marginBottom: 4 }}>{t('disease_detected')}</div>
                                    <div style={{ fontSize: 18, fontWeight: 700, color: isHealthy ? T.green800 : '#BF360C' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Icon name={isHealthy ? 'check' : 'bug'} size={18} color={isHealthy ? T.green800 : '#BF360C'} />
                                            {showUrdu ? (diseaseInfo?.urdu || result.prediction) : (diseaseInfo?.en || result.prediction)}
                                        </span>
                                    </div>
                                    {showUrdu && diseaseInfo?.en && (
                                        <div style={{ fontSize: 13, color: T.muted, marginTop: 2 }}>
                                            {diseaseInfo.en}
                                        </div>
                                    )}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        fontSize: 24,
                                        fontWeight: 700,
                                        color: isHealthy ? T.green800 : '#BF360C',
                                    }}>
                                        {result.confidence.toFixed(1)}%
                                    </div>
                                    <div style={{ fontSize: 11, color: T.muted }}>{t('disease_confidence')}</div>
                                </div>
                            </div>

                            {/* Tags */}
                            {diseaseInfo && diseaseInfo.pathogen && (
                                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                                    <span style={{
                                        background: 'white',
                                        border: `1px solid ${T.border}`,
                                        borderRadius: 6,
                                        fontSize: 11,
                                        padding: '3px 8px',
                                        color: T.muted,
                                    }}>
                                        {t(`pathogen_${diseaseInfo.pathogen.toLowerCase()}` as any) || diseaseInfo.pathogen}
                                    </span>
                                    <span style={{
                                        background: diseaseInfo.cure ? T.green50 : '#FBE9E7',
                                        border: `1px solid ${diseaseInfo.cure ? T.green100 : '#FFAB91'}`,
                                        borderRadius: 6,
                                        fontSize: 11,
                                        padding: '3px 8px',
                                        color: diseaseInfo.cure ? T.green800 : '#BF360C',
                                    }}>
                                        {diseaseInfo.cure ? t('disease_treatable') : t('disease_no_cure')}
                                    </span>
                                </div>
                            )}

                            {/* Action (bilingual Urdu / English) */}
                            {diseaseInfo && (
                                <div style={{
                                    background: 'white',
                                    borderRadius: 10,
                                    padding: '10px 12px',
                                    fontSize: 13,
                                    color: T.text,
                                    lineHeight: 1.6,
                                }}>
                                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('disease_action')}</div>
                                    <div>{showUrdu ? diseaseInfo.actionUr : diseaseInfo.actionEn}</div>
                                </div>
                            )}

                            {cycleId && (
                                <div style={{ marginTop: 10, fontSize: 11, color: T.muted, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Icon name="check" size={11} color={T.muted} /> {t('disease_saved')}
                                </div>
                            )}
                        </div>

                        {/* Scan again */}
                        <button
                            onClick={handleReset}
                            style={{
                                background: 'transparent',
                                color: T.green800,
                                border: `1.5px solid ${T.green800}`,
                                borderRadius: 12,
                                padding: '11px 20px',
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                                width: '100%',
                            }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Icon name="camera" size={15} color={T.green800} /> {t('disease_scan_another')}
                            </span>
                        </button>
                    </>
                )}

                {/* Scan History */}
                {cycleId && (
                    <div style={{
                        background: T.surface,
                        borderRadius: 16,
                        border: `1px solid ${T.border}`,
                        padding: '14px 16px',
                    }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: T.text, marginBottom: 12 }}>
                            {t('disease_history')}
                        </div>

                        {loadingHistory && (
                            <div style={{ fontSize: 13, color: T.muted, textAlign: 'center', padding: '8px 0' }}>
                                {t('disease_loading_history')}
                            </div>
                        )}

                        {!loadingHistory && history.length === 0 && (
                            <div style={{ fontSize: 13, color: T.muted, textAlign: 'center', padding: '8px 0' }}>
                                {t('disease_no_scans')}
                            </div>
                        )}

                        {history.map((scan, i) => {
                            const healthy = scan.prediction.toLowerCase().includes('healthy');
                            const info = getDiseaseInfo(scan.prediction);
                            return (
                                <div
                                    key={scan.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        paddingTop: i > 0 ? 10 : 0,
                                        marginTop: i > 0 ? 10 : 0,
                                        borderTop: i > 0 ? `1px solid ${T.border}` : 'none',
                                    }}
                                >
                                    <div>
                                        <div style={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: healthy ? T.green800 : '#BF360C',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 5,
                                        }}>
                                            <Icon name={healthy ? 'check' : 'bug'} size={12} color={healthy ? T.green800 : '#BF360C'} />
                                            {showUrdu ? (info?.urdu || scan.prediction) : (info?.en || scan.prediction)}
                                        </div>
                                        <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>
                                            {new Date(scan.scannedAt).toLocaleDateString('en-GB', {
                                                day: 'numeric', month: 'short', year: 'numeric',
                                            })}
                                        </div>
                                    </div>
                                    <div style={{
                                        fontSize: 13,
                                        fontWeight: 700,
                                        color: healthy ? T.green800 : '#BF360C',
                                    }}>
                                        {Number(scan.confidence).toFixed(1)}%
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </div>
    );
}
