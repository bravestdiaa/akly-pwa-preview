/* أكلي — المنطق المشترك (بدون واجهة): القاموس الأساسي، فهم الكميات، الحسابات، والدمج */
(function (root, factory) {
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.AklyCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* القيم لكل 100 جم من USDA FoodData Central (أو أقرب صنف مكافئ). كلها قابلة للتعديل. */
    const SEED_FOODS = [
        { id: 'seed-egg', name: 'بيضة كاملة', aliases: ['بيض', 'بيضة', 'بيض مسلوق', 'بيض كامل'], kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5, unitName: 'بيضة', unitGrams: 50 },
        { id: 'seed-egg-white', name: 'بياض بيض', aliases: ['بياض', 'بياض البيض', 'بياض بيضة'], kcal: 52, protein: 10.9, carbs: 0.7, fat: 0.2, unitName: 'بياض', unitGrams: 33 },
        { id: 'seed-egg-yolk', name: 'صفار بيض', aliases: ['صفار', 'صفار البيض', 'صفار بيضة'], kcal: 322, protein: 15.9, carbs: 3.6, fat: 26.5, unitName: 'صفار', unitGrams: 17 },
        { id: 'seed-baladi', name: 'عيش بلدي', aliases: ['عيش', 'رغيف', 'رغيف عيش', 'أرغفة', 'خبز بلدي'], kcal: 262, protein: 9.8, carbs: 55, fat: 2.6, unitName: 'رغيف', unitGrams: 90 },
        { id: 'seed-foul', name: 'فول مدمس', aliases: ['فول', 'طبق فول'], kcal: 110, protein: 7.6, carbs: 19.7, fat: 0.4, unitName: '', unitGrams: 0 },
        { id: 'seed-rice', name: 'رز أبيض مطبوخ', aliases: ['رز', 'أرز', 'رز ابيض', 'أرز مطبوخ'], kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3, unitName: '', unitGrams: 0 },
        { id: 'seed-chicken-breast', name: 'صدر فراخ مشوي', aliases: ['صدر فراخ', 'صدور فراخ', 'فراخ مشوية', 'صدر دجاج'], kcal: 165, protein: 31, carbs: 0, fat: 3.6, unitName: '', unitGrams: 0 },
        { id: 'seed-milk', name: 'لبن كامل الدسم', aliases: ['لبن', 'حليب', 'لبن كامل'], kcal: 61, protein: 3.2, carbs: 4.8, fat: 3.3, unitName: 'كوباية', unitGrams: 240 },
        { id: 'seed-milk-skim', name: 'لبن خالي الدسم', aliases: ['لبن خالي', 'لبن منزوع الدسم', 'حليب خالي الدسم'], kcal: 34, protein: 3.4, carbs: 5, fat: 0.1, unitName: 'كوباية', unitGrams: 240 },
        { id: 'seed-cottage', name: 'جبنة قريش', aliases: ['قريش', 'جبن قريش'], kcal: 72, protein: 12.4, carbs: 2.7, fat: 1, unitName: '', unitGrams: 0 },
        { id: 'seed-feta', name: 'جبنة فيتا', aliases: ['فيتا', 'جبنة بيضا فيتا'], kcal: 264, protein: 14.2, carbs: 4.1, fat: 21.3, unitName: '', unitGrams: 0 },
        { id: 'seed-yogurt', name: 'زبادي', aliases: ['زبادي سادة', 'لبن زبادي'], kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3, unitName: '', unitGrams: 0 },
        { id: 'seed-tuna-water', name: 'تونة في مية', aliases: ['تونة', 'تونه مية', 'تونة مصفاة'], kcal: 116, protein: 25.5, carbs: 0, fat: 0.8, unitName: '', unitGrams: 0 },
        { id: 'seed-tuna-oil', name: 'تونة في زيت', aliases: ['تونة بالزيت', 'تونة زيت'], kcal: 198, protein: 29.1, carbs: 0, fat: 8.2, unitName: '', unitGrams: 0 },
        { id: 'seed-oats', name: 'شوفان', aliases: ['شوفان ناشف', 'اوتس'], kcal: 379, protein: 13.2, carbs: 67.7, fat: 6.5, unitName: '', unitGrams: 0 },
        { id: 'seed-banana', name: 'موز', aliases: ['موزة', 'موزه'], kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3, unitName: 'موزة', unitGrams: 118 },
        { id: 'seed-apple', name: 'تفاح', aliases: ['تفاحة'], kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2, unitName: 'تفاحة', unitGrams: 182 },
        { id: 'seed-orange', name: 'برتقال', aliases: ['برتقالة'], kcal: 47, protein: 0.9, carbs: 11.8, fat: 0.1, unitName: 'برتقالة', unitGrams: 131 },
        { id: 'seed-dates', name: 'تمر', aliases: ['بلح', 'تمرة', 'بلحة'], kcal: 282, protein: 2.5, carbs: 75, fat: 0.4, unitName: 'تمرة', unitGrams: 7 },
        { id: 'seed-potato', name: 'بطاطس مسلوقة', aliases: ['بطاطس', 'بطاطا مسلوقة'], kcal: 86, protein: 1.7, carbs: 20, fat: 0.1, unitName: '', unitGrams: 0 },
        { id: 'seed-pasta', name: 'مكرونة مطبوخة', aliases: ['مكرونة', 'مكرونه', 'باستا'], kcal: 158, protein: 5.8, carbs: 30.9, fat: 0.9, unitName: '', unitGrams: 0 },
        { id: 'seed-lentils', name: 'عدس مطبوخ', aliases: ['عدس', 'شوربة عدس سادة'], kcal: 116, protein: 9, carbs: 20.1, fat: 0.4, unitName: '', unitGrams: 0 },
        { id: 'seed-tomato', name: 'طماطم', aliases: ['طماطماية', 'قوطة'], kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, unitName: '', unitGrams: 0 },
        { id: 'seed-cucumber', name: 'خيار', aliases: ['خيارة'], kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1, unitName: '', unitGrams: 0 },
        { id: 'seed-olive-oil', name: 'زيت زيتون', aliases: ['زيت'], kcal: 884, protein: 0, carbs: 0, fat: 100, unitName: 'معلقة كبيرة', unitGrams: 13.5 },
        { id: 'seed-sugar', name: 'سكر', aliases: ['سكر أبيض'], kcal: 387, protein: 0, carbs: 100, fat: 0, unitName: 'معلقة صغيرة', unitGrams: 4.2 },
        { id: 'seed-honey', name: 'عسل نحل', aliases: ['عسل'], kcal: 304, protein: 0.3, carbs: 82.4, fat: 0, unitName: 'معلقة كبيرة', unitGrams: 21 },
        { id: 'seed-peanut-butter', name: 'زبدة فول سوداني', aliases: ['زبدة فول', 'بينات بتر'], kcal: 588, protein: 25.1, carbs: 19.6, fat: 50.4, unitName: 'معلقة كبيرة', unitGrams: 16 }
    ].map((f) => Object.assign({ source: 'seed', updatedAt: 0 }, f));

    const MEAL_TYPES = [
        { key: 'breakfast', label: 'فطار' },
        { key: 'lunch', label: 'غدا' },
        { key: 'dinner', label: 'عشا' },
        { key: 'snack', label: 'سناك' }
    ];

    /* ---------- النصوص ---------- */
    function toEnglishDigits(s) {
        return String(s == null ? '' : s)
            .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
            .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
            .replace(/٫/g, '.');
    }
    function normWord(w) {
        if (w.length > 3 && w.indexOf('ال') === 0) w = w.slice(2);
        if (w.length > 4 && /ات$/.test(w)) w = w.slice(0, -2);
        if (w.length > 2 && /ه$/.test(w)) w = w.slice(0, -1);
        return w;
    }
    /* تطبيع للمقارنة: الهمزات، الياء، التاء المربوطة، التشكيل، "ال" والجمع "ات" */
    function norm(s) {
        return toEnglishDigits(s).toLowerCase()
            .replace(/[\u064B-\u0652\u0640]/g, '')
            .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
            .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
            .split(/\s+/).filter(Boolean).map(normWord).join(' ');
    }
    function parseNumber(s) {
        const t = toEnglishDigits(s).replace(/[٬,\s]/g, '');
        if (!t) return null;
        if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) return NaN;
        return Number(t);
    }
    function round(n, d) { const p = Math.pow(10, d == null ? 1 : d); return Math.round((Number(n) || 0) * p) / p; }

    /* ---------- الكميات ---------- */
    const WORD_NUMBERS = {
        'نص': 0.5, 'نصف': 0.5, 'ربع': 0.25, 'تلت': 1 / 3, 'ثلث': 1 / 3, 'تلتين': 2 / 3, 'ثلثين': 2 / 3, 'تلات ارباع': 0.75, 'ثلاث ارباع': 0.75,
        'واحد': 1, 'واحده': 1, 'اتنين': 2, 'اثنين': 2, 'تلاته': 3, 'ثلاثه': 3, 'تلات': 3, 'اربعه': 4, 'اربع': 4, 'خمسه': 5, 'خمس': 5, 'سته': 6, 'ست': 6
    };
    const GRAM_UNITS = ['جم', 'جرام', 'جرامات', 'غم', 'غرام', 'g', 'gm', 'gr', 'grams', 'جر'];
    const KILO_UNITS = ['كيلو', 'كجم', 'kg', 'كيلوجرام'];
    const ML_UNITS = ['مل', 'ملي', 'ml', 'مللي'];

    /* يفصل الجملة لأصناف: «،» «,» «+» سطر جديد، و«و» قبل رقم أو كلمة كمية */
    function splitMeal(text) {
        const t = toEnglishDigits(String(text || '')).replace(/\r/g, '').replace(/[^\S\n]+/g, ' ').trim();
        if (!t) return [];
        const out = [];
        t.split(/[،,+\n؛;]|\s+و\s*(?=[\d.])|\s+و\s+/).forEach((p) => {
            // «و» ملزوقة في كلمة كمية: «ونص رغيف» «وربع كيلو»
            p.split(/\s+و(?=(?:نص|نصف|ربع|تلت|ثلث|كوبايه|كوباية|معلقه|معلقة|رغيف|طبق|علبه|علبة)(?:\s|$))/).forEach((q) => {
                q = q.trim();
                if (!q) return;
                // «رغيف ونص»: النص تبع اللي قبله
                if (out.length && /^(نص|نصف)$/.test(norm(q))) { out[out.length - 1] += ' ونص'; return; }
                out.push(q);
            });
        });
        return out;
    }

    /* يقرأ الكمية من أول الجزء: {qty, unitKind:'g'|'unit'|null, rest} */
    function readQuantity(piece) {
        let s = toEnglishDigits(piece).trim();
        let qty = null, kind = null;
        let m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+)\s*/);
        if (m && Number(m[2]) > 0) { qty = Number(m[1]) / Number(m[2]); s = s.slice(m[0].length); }
        else if ((m = s.match(/^(\d+(?:\.\d+)?|\.\d+)\s*/))) { qty = Number(m[1]); s = s.slice(m[0].length); }
        else {
            const n = norm(s).split(' ');
            for (const len of [2, 1]) {
                const w = n.slice(0, len).join(' ');
                if (len <= n.length && Object.prototype.hasOwnProperty.call(WORD_NUMBERS, w)) {
                    qty = WORD_NUMBERS[w];
                    s = s.split(/\s+/).slice(len).join(' ');
                    break;
                }
            }
        }
        // «رغيف ونص» / «2 ونص»
        const words = s.split(/\s+/).filter(Boolean);
        const first = (words[0] || '').toLowerCase();
        const firstN = norm(first);
        if (GRAM_UNITS.indexOf(first) !== -1 || GRAM_UNITS.indexOf(firstN) !== -1) { kind = 'g'; words.shift(); }
        else if (KILO_UNITS.indexOf(first) !== -1 || KILO_UNITS.indexOf(firstN) !== -1) { kind = 'g'; qty = (qty == null ? 1 : qty) * 1000; words.shift(); }
        else if (ML_UNITS.indexOf(first) !== -1 || ML_UNITS.indexOf(firstN) !== -1) { kind = 'g'; words.shift(); }
        else {
            // ملزوق: 40جم
            const g = first.match(/^(جم|جرام|g|gm|مل|ml)(.*)$/);
            if (qty != null && g && !g[2]) { kind = 'g'; words.shift(); }
        }
        let rest = words.join(' ');
        if (/^و\s*(نص|نصف)$/.test(norm(rest.split(' ').slice(-1)[0] || '')) && words.length > 1) {
            qty = (qty == null ? 1 : qty) + 0.5; rest = words.slice(0, -1).join(' ').replace(/\s+و$/, '');
        }
        return { qty: qty, unitKind: kind, rest: rest.trim() };
    }

    /* أفضل صنف في القاموس لنص: أطول اسم/اسم تاني موجود ككلمات كاملة في النص */
    function matchFood(text, foods) {
        const t = ' ' + norm(text) + ' ';
        if (t.trim() === '') return null;
        let best = null, bestLen = 0, bestExact = false;
        for (const f of foods) {
            const names = [f.name].concat(f.aliases || []);
            if (f.unitName) names.push(f.unitName + ' ' + f.name);
            for (const nm of names) {
                const n = norm(nm);
                if (!n) continue;
                const exact = t.trim() === n;
                if (t.indexOf(' ' + n + ' ') !== -1 && (n.length > bestLen || (n.length === bestLen && exact && !bestExact))) {
                    best = f; bestLen = n.length; bestExact = exact;
                }
            }
        }
        return best;
    }

    /* يحوّل الجزء لصف: يحسب من القاموس لو الصنف معروف */
    function parsePiece(piece, foods) {
        const q = readQuantity(piece);
        let rest = q.rest, qty = q.qty, kind = q.unitKind;
        // المثنى بدون رقم: «بيضتين» «رغيفين»
        if (qty == null && !kind) {
            const w = rest.split(/\s+/);
            const d = (w[0] || '').match(/^(.+?)(تين|ين)$/);
            if (d) {
                const cand = [d[1] + 'ة', d[1]].concat(w.slice(1).length ? [] : []);
                for (const c of cand) {
                    const f = matchFood([c].concat(w.slice(1)).join(' '), foods);
                    if (f) { qty = 2; rest = [c].concat(w.slice(1)).join(' '); break; }
                }
            }
        }
        const food = matchFood(rest, foods) || (rest ? null : null);
        const row = { raw: piece.trim(), name: food ? food.name : (rest || piece).trim(), foodId: food ? food.id : null, qty: null, unit: 'جم', grams: 0, unitName: food ? (food.unitName || '') : '', unitGrams: food ? (Number(food.unitGrams) || 0) : 0, per100: food ? { kcal: food.kcal, protein: food.protein, carbs: food.carbs, fat: food.fat } : null };
        if (kind === 'g') { row.qty = qty; row.unit = 'جم'; }
        else if (qty != null) {
            if (row.unitName && row.unitGrams > 0) { row.qty = qty; row.unit = row.unitName; }
            else if (qty >= 5 || !food) { row.qty = qty; row.unit = 'جم'; if (qty < 5) row.qty = null; }
            else { row.qty = null; }
        } else if (food && row.unitName && row.unitGrams > 0) { row.qty = 1; row.unit = row.unitName; }
        return recompute(row);
    }

    /* «رز وخيارة»: «و» ملزوقة في اسم أكلة معروفة بالظبط → صنفين. «ورق عنب» و«وراك» زي ما هما */
    function splitByFoods(piece, foods) {
        const words = piece.split(/\s+/).filter(Boolean);
        for (let i = 1; i < words.length; i++) {
            const w = words[i];
            if (w.length < 3 || w[0] !== 'و') continue;
            if (findFoodByName(foods, words.slice(i, i + 3).join(' ')) || findFoodByName(foods, words.slice(i, i + 2).join(' ')) || findFoodByName(foods, w)) continue;
            const rest = w.slice(1);
            for (const len of [3, 2, 1]) {
                if (i + len > words.length) continue;
                const phrase = [rest].concat(words.slice(i + 1, i + len)).join(' ');
                if (findFoodByName(foods, phrase)) {
                    return [words.slice(0, i).join(' ')].concat(splitByFoods([rest].concat(words.slice(i + 1)).join(' '), foods));
                }
            }
        }
        return [piece];
    }
    function parseMeal(text, foods) {
        const pieces = [];
        splitMeal(text).forEach((p) => { splitByFoods(p, foods).forEach((q) => pieces.push(q)); });
        return pieces.map((p) => parsePiece(p, foods));
    }

    /* يعيد حساب الجرامات والقيم من الكمية والوحدة والقيم لكل 100 جم */
    function recompute(row) {
        const qty = Number(row.qty);
        if (!(qty > 0)) { row.grams = 0; }
        else if (row.unit === 'جم' || !row.unit) { row.grams = qty; }
        else { row.grams = qty * (Number(row.unitGrams) || 0); }
        row.grams = round(row.grams, 1);
        if (row.per100 && row.grams > 0) {
            ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { row[k] = round(Number(row.per100[k] || 0) * row.grams / 100, k === 'kcal' ? 0 : 1); });
        } else if (!row.per100) {
            ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { if (row[k] == null) row[k] = 0; });
        } else {
            ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { row[k] = 0; });
        }
        return row;
    }

    /* تعديل قيمة يدوي: نحدّث القيمة لكل 100 جم علشان القاموس */
    function setValue(row, key, value) {
        const v = Math.max(0, Number(value) || 0);
        row[key] = key === 'kcal' ? Math.round(v) : round(v, 1);
        if (row.grams > 0) {
            if (!row.per100) row.per100 = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
            ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { row.per100[k] = round(Number(row[k] || 0) * 100 / row.grams, 2); });
        }
        return row;
    }

    function totals(items) {
        const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
        (items || []).forEach((it) => { ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { t[k] += Number(it[k]) || 0; }); });
        t.kcal = Math.round(t.kcal);
        ['protein', 'carbs', 'fat'].forEach((k) => { t[k] = round(t[k], 1); });
        return t;
    }
    function dayTotals(meals, date) {
        return totals([].concat.apply([], meals.filter((m) => m.date === date).map((m) => m.items || [])));
    }
    function addDays(date, n) {
        const [y, m, d] = date.split('-').map(Number);
        const x = new Date(Date.UTC(y, m - 1, d + n));
        return x.toISOString().slice(0, 10);
    }
    function weekDays(endDate) {
        const out = [];
        for (let i = 6; i >= 0; i--) out.push(addDays(endDate, -i));
        return out;
    }
    function defaultMealType(hour) {
        if (hour >= 4 && hour < 11) return 'breakfast';
        if (hour >= 11 && hour < 17) return 'lunch';
        if (hour >= 17 && hour < 23) return 'dinner';
        return 'snack';
    }
    function progress(value, target) {
        const t = Number(target);
        if (!(t > 0)) return null;
        return { pct: Math.round(value / t * 100), remaining: round(t - value, 0), over: value > t };
    }

    /* صنف القاموس من صف مؤكد (لو فيه جرامات وقيم) */
    function foodFromRow(row, existing, now) {
        if (!row || !String(row.name || '').trim() || !(row.grams > 0) || !row.per100) return null;
        const base = existing ? Object.assign({}, existing) : { id: 'f' + now.toString(36) + Math.random().toString(36).slice(2, 7), aliases: [], unitName: '', unitGrams: 0 };
        base.name = existing ? existing.name : String(row.name).trim().slice(0, 80);
        ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => { base[k] = round(row.per100[k], 1); });
        if (row.unit && row.unit !== 'جم' && row.unitGrams > 0) { base.unitName = row.unit; base.unitGrams = round(row.unitGrams, 1); }
        else if (row.unitName && row.unitGrams > 0 && !base.unitName) { base.unitName = row.unitName; base.unitGrams = round(row.unitGrams, 1); }
        if (existing && norm(row.name) !== norm(existing.name) && (existing.aliases || []).map(norm).indexOf(norm(row.name)) === -1 && String(row.name).trim()) {
            base.aliases = (existing.aliases || []).concat([String(row.name).trim()]).slice(0, 12);
        }
        base.source = row.source === 'ai' ? 'ai' : (existing && existing.source === 'seed' && !row.edited ? 'seed' : (row.source || 'user'));
        if (existing && existing.source === 'seed' && !row.edited) return null; // ما اتغيرش: مفيش داعي نكتبه
        base.updatedAt = now;
        return base;
    }
    function findFoodByName(foods, name) {
        const n = norm(name);
        return foods.find((f) => norm(f.name) === n || (f.aliases || []).some((a) => norm(a) === n)) || null;
    }

    /* دمج نسخة الجهاز مع نسخة الشيت (لكل نوع): آخر تعديل يكسب، والحذف من جهاز تاني بيتنفذ */
    function mergeById(local, remote, opts) {
        opts = opts || {};
        const queuedUp = opts.queuedUpserts || new Set();
        const queuedDel = opts.queuedDeletes || new Set();
        const known = opts.known || new Set();
        const R = new Map();
        remote.forEach((r) => { if (r && r.id) R.set(String(r.id), r); });
        const result = [], toPush = [], dropQueued = [];
        const seen = new Set();
        local.forEach((l) => {
            const id = String(l.id); seen.add(id);
            const r = R.get(id);
            if (r) {
                const lu = Number(l.updatedAt) || 0, ru = Number(r.updatedAt) || 0;
                if (ru > lu) { result.push(r); if (queuedUp.has(id)) dropQueued.push(id); }
                else { result.push(l); if (lu > ru && !queuedUp.has(id)) toPush.push(l); }
            } else if (queuedUp.has(id)) {
                result.push(l);
            } else if (known.has(id)) {
                // كان في الشيت واتمسح من جهاز تاني
            } else if (opts.dropUntouchedSeeds && l.source === 'seed' && !(Number(l.updatedAt) > 0) && R.size > 0) {
                // القاموس الأساسي جاي من الشيت
            } else {
                result.push(l); toPush.push(l);
            }
        });
        R.forEach((r, id) => { if (!seen.has(id) && !queuedDel.has(id)) result.push(r); });
        return { result: result, toPush: toPush, dropQueued: dropQueued, known: new Set(R.keys()) };
    }

    return { SEED_FOODS, MEAL_TYPES, toEnglishDigits, norm, parseNumber, round, splitMeal, readQuantity, matchFood, parsePiece, parseMeal, recompute, setValue, totals, dayTotals, addDays, weekDays, defaultMealType, progress, foodFromRow, findFoodByName, mergeById };
});
