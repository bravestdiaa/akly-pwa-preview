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
        { id: 'seed-egg-white', name: 'بياض بيض', aliases: ['بياض', 'بياض البيض', 'بياض بيضة'], kcal: 54, protein: 11, carbs: 1, fat: 0.5, unitName: 'بياض', unitGrams: 33, source: 'chat' },
        { id: 'seed-egg-yolk', name: 'صفار بيض', aliases: ['صفار', 'صفار البيض', 'صفار بيضة'], kcal: 320, protein: 17.5, carbs: 2.5, fat: 27.5, unitName: 'صفار', unitGrams: 17, source: 'chat' },
        { id: 'seed-baladi', name: 'عيش بلدي', aliases: ['عيش', 'رغيف', 'رغيف عيش', 'أرغفة', 'خبز بلدي'], kcal: 262, protein: 9.8, carbs: 55, fat: 2.6, unitName: 'رغيف', unitGrams: 90 },
        { id: 'seed-foul', name: 'فول مدمس', aliases: ['فول', 'طبق فول'], kcal: 85, protein: 7, carbs: 12, fat: 0.5, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-rice', name: 'رز أبيض مطبوخ', aliases: ['رز', 'أرز', 'رز ابيض', 'أرز مطبوخ'], kcal: 145.6, protein: 2.4, carbs: 28, fat: 2.4, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-chicken-breast', name: 'صدر فراخ مشوي', aliases: ['صدر فراخ', 'صدور فراخ', 'فراخ مشوية', 'صدر دجاج'], kcal: 164.8, protein: 28.6, carbs: 0, fat: 2.4, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-milk', name: 'لبن كامل الدسم', aliases: ['لبن', 'حليب', 'لبن كامل'], kcal: 59.1, protein: 3.4, carbs: 5, fat: 2.3, unitName: 'كوباية', unitGrams: 240, source: 'chat' },
        { id: 'seed-milk-skim', name: 'لبن خالي الدسم', aliases: ['لبن خالي', 'لبن منزوع الدسم', 'حليب خالي الدسم'], kcal: 34, protein: 3.4, carbs: 5, fat: 0.1, unitName: 'كوباية', unitGrams: 240 },
        { id: 'seed-cottage', name: 'جبنة قريش', aliases: ['قريش', 'جبن قريش'], kcal: 100, protein: 12, carbs: 4, fat: 4, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-feta', name: 'جبنة فيتا', aliases: ['فيتا', 'جبنة بيضا فيتا'], kcal: 264, protein: 14.2, carbs: 4.1, fat: 21.3, unitName: '', unitGrams: 0 },
        { id: 'seed-yogurt', name: 'زبادي', aliases: ['زبادي سادة', 'لبن زبادي'], kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3, unitName: '', unitGrams: 0 },
        { id: 'seed-tuna-water', name: 'تونة في مية', aliases: ['تونة', 'تونه مية', 'تونة مصفاة'], kcal: 116, protein: 25.5, carbs: 0, fat: 0.8, unitName: '', unitGrams: 0 },
        { id: 'seed-tuna-oil', name: 'تونة في زيت', aliases: ['تونة بالزيت', 'تونة زيت'], kcal: 198, protein: 29.1, carbs: 0, fat: 8.2, unitName: '', unitGrams: 0 },
        { id: 'seed-oats', name: 'شوفان', aliases: ['شوفان ناشف', 'اوتس'], kcal: 379, protein: 13.2, carbs: 67.7, fat: 6.5, unitName: '', unitGrams: 0 },
        { id: 'seed-banana', name: 'موز', aliases: ['موزة', 'موزه'], kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3, unitName: 'موزة', unitGrams: 118 },
        { id: 'seed-apple', name: 'تفاح', aliases: ['تفاحة'], kcal: 50, protein: 0.3, carbs: 12.5, fat: 0.1, unitName: 'تفاحة', unitGrams: 182, source: 'chat' },
        { id: 'seed-orange', name: 'برتقال', aliases: ['برتقالة'], kcal: 47, protein: 0.9, carbs: 11.8, fat: 0.1, unitName: 'برتقالة', unitGrams: 131 },
        { id: 'seed-dates', name: 'تمر', aliases: ['بلح', 'تمرة', 'بلحة'], kcal: 272.9, protein: 3.3, carbs: 66.7, fat: 0.1, unitName: 'تمرة', unitGrams: 7, source: 'chat' },
        { id: 'seed-potato', name: 'بطاطس مسلوقة', aliases: ['بطاطس'], kcal: 80, protein: 2, carbs: 17, fat: 0, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-pasta', name: 'مكرونة مطبوخة', aliases: ['مكرونة', 'مكرونه', 'باستا'], kcal: 158, protein: 5.8, carbs: 30.9, fat: 0.9, unitName: '', unitGrams: 0 },
        { id: 'seed-lentils', name: 'عدس مطبوخ', aliases: ['عدس', 'شوربة عدس سادة'], kcal: 116, protein: 9, carbs: 20.1, fat: 0.4, unitName: '', unitGrams: 0 },
        { id: 'seed-tomato', name: 'طماطم', aliases: ['طماطماية', 'قوطة'], kcal: 24, protein: 1, carbs: 5, fat: 0.2, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-cucumber', name: 'خيار', aliases: ['خيارة'], kcal: 15.4, protein: 0.8, carbs: 3.1, fat: 0.2, unitName: '', unitGrams: 0, source: 'chat' },
        { id: 'seed-olive-oil', name: 'زيت زيتون', aliases: ['زيت'], kcal: 900, protein: 0, carbs: 0, fat: 100, unitName: 'معلقة كبيرة', unitGrams: 13.5, source: 'chat' },
        { id: 'seed-sugar', name: 'سكر', aliases: ['سكر أبيض'], kcal: 387, protein: 0, carbs: 100, fat: 0, unitName: 'معلقة صغيرة', unitGrams: 4.2 },
        { id: 'seed-honey', name: 'عسل نحل', aliases: ['عسل'], kcal: 304, protein: 0.3, carbs: 82.4, fat: 0, unitName: 'معلقة كبيرة', unitGrams: 21 },
        { id: 'seed-peanut-butter', name: 'زبدة فول سوداني', aliases: ['زبدة فول', 'بينات بتر'], kcal: 588, protein: 25.1, carbs: 19.6, fat: 50.4, unitName: 'معلقة كبيرة', unitGrams: 16 },
        { id: 'seed-tahini', name: 'طحينة سمسم', aliases: ['طحينة', 'طحينه', 'طحينة سمسم'], kcal: 595, protein: 17, carbs: 21.2, fat: 53.8, unitName: 'معلقة كبيرة', unitGrams: 15 },
        { id: 'seed-milk-powder', name: 'لبن بودرة', aliases: ['لبن مجفف', 'حليب بودرة', 'مسحوق لبن'], kcal: 496, protein: 26.3, carbs: 38.4, fat: 26.7, unitName: 'معلقة كبيرة', unitGrams: 8 },
        { id: 'seed-stevia', name: 'ستيفيا', aliases: ['سكر ستيفيا', 'محلي ستيفيا', 'ستيفيا بودرة'], kcal: 0, protein: 0, carbs: 0, fat: 0, unitName: 'معلقة صغيرة', unitGrams: 1 },
    
        /* أكلات تامر من شات جروك «sport» — المصدر «من شاتك». القيم لكل 100 جم (اتحولت من الحصة) */
        { id: "chat-toast-sun", name: "توست سن", aliases: [], kcal: 260, protein: 8.8, carbs: 48, fat: 3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-toast-sun-barley", name: "توست سن شعير", aliases: ["توست سن من دقيق الشعير"], kcal: 260, protein: 9, carbs: 48, fat: 3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-rice-toast", name: "توست أرز", aliases: ["توست صحي", "شريحة توست أرز"], kcal: 260, protein: 11.6, carbs: 20, fat: 3.4, unitName: "شريحة", unitGrams: 10, source: 'chat' },
        { id: "chat-cottage-tomato", name: "قريش + طماطم", aliases: ["قريش بالطماطم", "جبنة قريش بالطماطم"], kcal: 115, protein: 12.5, carbs: 6.5, fat: 4.1, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-cottage-tomato-cucumber", name: "قريش + طماطم وخيار", aliases: [], kcal: 100, protein: 12, carbs: 5.3, fat: 4, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-lupine", name: "ترمس", aliases: [], kcal: 95, protein: 12, carbs: 10, fat: 2, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-whole-bread", name: "عيش حبة كاملة", aliases: ["خبز حبة كاملة"], kcal: 250, protein: 9, carbs: 45, fat: 3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-barley-bread", name: "عيش شعير ريف", aliases: ["خبز شعير (ريف)", "عيش بدقيق الشعير", "خبز شعير", "عيش شعير"], kcal: 281, protein: 9.7, carbs: 52.9, fat: 3.1, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-protein-bar", name: "بروتين بار", aliases: ["بار بروتين"], kcal: 370, protein: 35, carbs: 35, fat: 10, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-chicken-parts", name: "فراخ (صدر وورك)", aliases: ["فراخ", "صدر وورك فراخ", "فراخ صدر وورك", "صدر وورك", "فراخ صدر وورك"], kcal: 166.7, protein: 30, carbs: 0, fat: 3.3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-beef-boiled", name: "لحم بقري مسلوق", aliases: ["لحم بقري", "لحمة مسلوقة"], kcal: 187.1, protein: 27.8, carbs: 0, fat: 7.8, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-kofta", name: "كفتة", aliases: [], kcal: 248, protein: 18, carbs: 2, fat: 17.5, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-beetroot", name: "بنجر", aliases: [], kcal: 45, protein: 2.5, carbs: 10, fat: 0, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-halawa", name: "حلاوة طحينية", aliases: ["حلاوة طحينية صحية", "حلاوة صحية"], kcal: 500, protein: 16.8, carbs: 44.3, fat: 36.8, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-sweet-potato", name: "بطاطا حلوة مسلوقة", aliases: ["بطاطا حلوة", "بطاطا", "بطاطا مسلوقة"], kcal: 90, protein: 2, carbs: 21, fat: 0.3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-sweet-potato-roasted", name: "بطاطا حلوة مشوية", aliases: [], kcal: 89.8, protein: 2, carbs: 20, fat: 0.2, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-mix-pasta", name: "خليط مكرونة/شوفان/لبن/قريش", aliases: [], kcal: 168.8, protein: 12.5, carbs: 20, fat: 4.4, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-freekeh", name: "فريك مطبوخ", aliases: ["فريك"], kcal: 116, protein: 4, carbs: 24, fat: 0.6, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-lentil-soup", name: "شوربة عدس", aliases: [], kcal: 92.3, protein: 6.2, carbs: 13.8, fat: 0.8, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-yellow-lentil-soup", name: "شوربة عدس أصفر", aliases: [], kcal: 80, protein: 4.5, carbs: 12.9, fat: 1.9, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-custard-apple", name: "قشطة (ثمرة)", aliases: ["فاكهة القشطة", "سكر تفاح"], kcal: 90, protein: 2, carbs: 22, fat: 0.4, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-falafel", name: "فلافل صحية", aliases: ["فلافل مشوية", "فلافل"], kcal: 150, protein: 9.8, carbs: 17.8, fat: 4, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-salad-cabbage", name: "سلطة (كابوتشي + فلفل + رمان)", aliases: ["سلطة"], kcal: 31.1, protein: 1.1, carbs: 6.7, fat: 0.2, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-potato-saute-light", name: "بطاطس متشوحة برشة زيت", aliases: [], kcal: 170, protein: 2.4, carbs: 28, fat: 7, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-potato-saute-oil", name: "بطاطس متشوحة بملعقة زيت", aliases: [], kcal: 180, protein: 2.5, carbs: 30, fat: 7.5, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-potato-cooked", name: "بطاطس مطبوخة", aliases: [], kcal: 82.4, protein: 1.8, carbs: 18.8, fat: 0.2, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-oat-flour", name: "دقيق شوفان", aliases: [], kcal: 392, protein: 14, carbs: 66, fat: 6, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-cocoa", name: "كاكاو خام", aliases: ["كاكاو"], kcal: 250, protein: 20, carbs: 30, fat: 11.7, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-sunflower-oil", name: "زيت عباد الشمس", aliases: ["زيت عباد"], kcal: 900, protein: 0, carbs: 0, fat: 100, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-cake", name: "كيك صحي", aliases: ["كيكة صحية", "كيك صحى", "كيكة صحى"], kcal: 310, protein: 11.6, carbs: 28, fat: 16, unitName: "", unitGrams: 0, source: 'chat',
          recipeText: '250 جم دقيق شوفان و1 كيس بيكنج بودر و30 جم كاكاو خام و30 جم سكر نوكال و70 جم زيت عباد الشمس و220 جم لبن وعلبة زبادي يوناني أخضر و3 بيضات كاملة',
          // مكونات الكيكة زي ما اتكتبت في الشات. قيم كل مكوّن هي اللي حسبها جروك في الشات.
          // علبة اليوناني مالهاش وزن بالجرام في الشات، فالوزن بعد الخبز (650–750 جم) مش متسجل كرقم واحد.
          recipe: [
              { name: 'دقيق شوفان', foodId: 'chat-oat-flour', qty: 250, unit: 'جم', grams: 250, kcal: 980, protein: 35, carbs: 165, fat: 15 },
              { name: 'بيكنج بودر', foodId: null, qty: 1, unit: 'كيس', grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0 },
              { name: 'كاكاو خام', foodId: 'chat-cocoa', qty: 30, unit: 'جم', grams: 30, kcal: 75, protein: 6, carbs: 9, fat: 3.5 },
              { name: 'سكر نوكال', foodId: null, qty: 30, unit: 'جم', grams: 30, kcal: 0, protein: 0, carbs: 0, fat: 0 },
              { name: 'زيت عباد الشمس', foodId: 'chat-sunflower-oil', qty: 70, unit: 'جم', grams: 70, kcal: 630, protein: 0, carbs: 0, fat: 70 },
              { name: 'لبن', foodId: 'seed-milk', qty: 220, unit: 'جم', grams: 220, kcal: 130, protein: 7.5, carbs: 11, fat: 5 },
              { name: 'زبادي يوناني أخضر', foodId: null, qty: 1, unit: 'علبة', grams: 0, kcal: 125, protein: 15, carbs: 6, fat: 3.6 },
              { name: 'بيض كامل', foodId: 'seed-egg', qty: 3, unit: 'بيضة', grams: 150, unitGrams: 50, kcal: 220, protein: 19, carbs: 1.5, fat: 15 }
          ], seedVersion: 4 },
        { id: "chat-mullet", name: "سمك بوري", aliases: ["بوري"], kcal: 150, protein: 20, carbs: 0, fat: 6.4, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-tilapia", name: "سمك بلطي", aliases: ["بلطي"], kcal: 120, protein: 20, carbs: 0, fat: 3.3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-botargo", name: "بطارخ", aliases: [], kcal: 280, protein: 24, carbs: 2, fat: 18, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-zucchini", name: "كوسة مطبوخة", aliases: ["كوسة"], kcal: 21.7, protein: 1.5, carbs: 3.7, fat: 0.3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-molokhia", name: "ملوخية", aliases: [], kcal: 30, protein: 2, carbs: 4, fat: 0.7, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-grilled-fish", name: "سمك مشوي", aliases: [], kcal: 120, protein: 22, carbs: 0, fat: 3, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-shrimp", name: "جمبري مسلوق", aliases: ["جمبري"], kcal: 100, protein: 21, carbs: 0, fat: 1, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-maamoul", name: "معمول (شعير + سمن + عجوة)", aliases: ["معمول"], kcal: 525, protein: 6.3, carbs: 45, fat: 35, unitName: "", unitGrams: 0, source: 'chat' },
        { id: "chat-roumi", name: "جبنة رومي", aliases: ["رومي"], kcal: 361.1, protein: 25, carbs: 2.8, fat: 27.8, unitName: "", unitGrams: 0, source: 'chat' },
        // شاي بلبن: ملاحظاتك بتديه للكوب (80 سعرة | 3 بروتين | 8 كارب | 3.5 دهون) من غير وزن بالجرام، فالكوب هنا هو الوحدة (الحصة): القيم دي للكوب الواحد
        { id: "chat-tea-milk", name: "شاي بلبن", aliases: ["شاى بلبن", "شاي باللبن", "شاى باللبن", "كوباية شاي بلبن", "كوباية شاي باللبن"], kcal: 80, protein: 3, carbs: 8, fat: 3.5, unitName: "كوب", unitGrams: 100, source: 'chat' },
    ].map((f) => Object.assign({ source: 'seed', updatedAt: 0 }, f)).map((f) => (f.source === 'chat' && !f.seedVersion ? Object.assign(f, { seedVersion: 4 }) : f));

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

    /* كلمات ما بتفرقش في تحديد الصنف: وحدات وأوصاف («كوب شاي بلبن» = «شاي بلبن»، «توست شعير طري» = «توست شعير») */
    const FILLER_WORDS = new Set(['كوب', 'كوباية', 'كوبايه', 'كاسة', 'فنجان', 'طري', 'طريه', 'طازج', 'طازه', 'شويه', 'شوية', 'حته', 'حتة', 'صغير', 'صغيره', 'كبير', 'كبيره', 'سخن', 'ساخن', 'بارد', 'مع', 'من', 'في'].map(norm));
    function contentWords(text) {
        return norm(text).split(' ').filter((w) => w && !FILLER_WORDS.has(w) && !/^\d/.test(w));
    }
    /* أقرب صنف في القاموس بالكلمات المشتركة (كلمتين على الأقل وتشابه 60% فأكتر). اقتراح بس، مش بديل صامت */
    function suggestFood(text, foods) {
        const q = contentWords(text);
        if (q.length < 2) return null;
        const qs = new Set(q);
        let best = null;
        for (const f of foods) {
            for (const nm of [f.name].concat(f.aliases || [])) {
                const fw = Array.from(new Set(contentWords(nm)));
                if (fw.length < 2) continue;
                let shared = 0;
                fw.forEach((w) => { if (qs.has(w)) shared++; });
                if (shared < 2) continue;
                const score = 2 * shared / (qs.size + fw.length);
                if (score < 0.6) continue;
                if (!best || score > best.score || (score === best.score && fw.length < best.len)) best = { food: f, score: score, len: fw.length };
            }
        }
        return best ? { food: best.food, score: Math.round(best.score * 100) / 100 } : null;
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
        recompute(row);
        // صنف مش في القاموس بس قريب من صنف فيه: اقتراح (الصف كما هو مش متغير، والصف المقترح جاهز لو وافق)
        if (!food && rest) {
            const sug = suggestFood(rest, foods);
            if (sug) {
                const alt = parsePiece(piece, [Object.assign({}, sug.food, { aliases: (sug.food.aliases || []).concat([rest]) })]);
                if (alt.foodId === sug.food.id) { delete alt.suggest; row.suggest = { foodId: sug.food.id, name: sug.food.name, score: sug.score, row: alt }; }
            }
        }
        return row;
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
    /* الهدف ممكن رقم واحد أو {min,max}. رقم واحد = الحدّين متساويين. */
    function normalizeTarget(t) {
        if (t == null || t === '') return null;
        if (typeof t === 'object') {
            const min = Number(t.min), max = Number(t.max);
            const hasMin = isFinite(min) && min > 0, hasMax = isFinite(max) && max > 0;
            if (!hasMin && !hasMax) return null;
            if (hasMin && hasMax) return { min: Math.min(min, max), max: Math.max(min, max) };
            const v = hasMin ? min : max;
            return { min: v, max: v };
        }
        const n = Number(t);
        if (!(isFinite(n) && n > 0)) return null;
        return { min: n, max: n };
    }
    function normalizeTargets(raw) {
        const out = {};
        ['kcal', 'protein', 'carbs', 'fat'].forEach((k) => {
            const n = normalizeTarget(raw && raw[k]);
            if (n) out[k] = n;
        });
        return out;
    }
    /* شريط التقدم: تحت الحد الأدنى / جوه المدى / عدّى الحد الأقصى */
    function progress(value, target) {
        const t = normalizeTarget(target);
        if (!t) return null;
        const v = Number(value) || 0;
        const span = Math.max(t.max, 1);
        const pct = Math.round(v / span * 100);
        const toMin = round(t.min - v, 1);
        const overMax = round(v - t.max, 1);
        let status = 'ok';
        if (v < t.min) status = 'under';
        else if (v > t.max) status = 'over';
        return {
            pct: pct, status: status,
            min: t.min, max: t.max,
            remaining: toMin, // موجب = لسه محتاج للحد الأدنى
            over: overMax > 0 ? overMax : 0,
            single: t.min === t.max
        };
    }
    function recipeTotals(items) {
        return totals(items || []);
    }
    /* وزن الطبخة النهائي اختياري؛ لو فاضي نستخدم مجموع المكونات */
    function recipePer100(items, finalGrams) {
        const t = recipeTotals(items);
        const sumG = (items || []).reduce((s, it) => s + (Number(it.grams) || 0), 0);
        const g = Number(finalGrams);
        const base = (isFinite(g) && g > 0) ? g : sumG;
        if (!(base > 0)) return { totals: t, sumGrams: sumG, finalGrams: 0, per100: { kcal: 0, protein: 0, carbs: 0, fat: 0 }, per10: { kcal: 0, protein: 0, carbs: 0, fat: 0 }, per1: { kcal: 0, protein: 0, carbs: 0, fat: 0 } };
        const per100 = {
            kcal: round(t.kcal * 100 / base, 1),
            protein: round(t.protein * 100 / base, 1),
            carbs: round(t.carbs * 100 / base, 1),
            fat: round(t.fat * 100 / base, 1)
        };
        const scale = (f) => ({ kcal: round(per100.kcal * f, 1), protein: round(per100.protein * f, 1), carbs: round(per100.carbs * f, 1), fat: round(per100.fat * f, 1) });
        return { totals: t, sumGrams: round(sumG, 1), finalGrams: round(base, 1), per100: per100, per10: scale(0.1), per1: scale(0.01) };
    }
    /* Mifflin-St Jeor + عامل النشاط + تعديل الهدف */
    const ACTIVITY = [
        { key: 'sedentary', label: 'قليل الحركة (شغل قاعد معظم الوقت)', factor: 1.2 },
        { key: 'light', label: 'حركة خفيفة (تمشية أو شغل واقف شوية)', factor: 1.375 },
        { key: 'moderate', label: 'نشاط متوسط (شغل مكتبي + تمرين 3–5 أيام في الأسبوع)', factor: 1.55 },
        { key: 'active', label: 'نشاط عالي (تمرين معظم أيام الأسبوع)', factor: 1.725 },
        { key: 'athlete', label: 'رياضي يومي أو شغل شاق', factor: 1.9 }
    ];
    const GOALS = [
        { key: 'lose', label: 'خسارة دهون مع الحفاظ على العضل', kcalAdj: -500, protein: [1.8, 2.4] },
        { key: 'maintain', label: 'تثبيت الوزن', kcalAdj: 0, protein: [1.6, 2.0] },
        { key: 'gain', label: 'زيادة وزن', kcalAdj: 300, protein: [1.6, 2.2] }
    ];
    /* أهداف وتمهيد الحاسبة من شات جروك «sport» بتاع تامر (كلها قابلة للتعديل) */
    const DEFAULT_TARGETS = { kcal: 2050, protein: { min: 150, max: 180 }, carbs: { min: 150, max: 200 }, fat: { min: 40, max: 60 } };
    const DEFAULT_PROFILE = { age: null, sex: '', height: null, weight: 93, activity: 'moderate', goal: 'lose', rate: 'normal' };

    /* سرعة التغيير (اختياري): فرق السعرات في اليوم */
    const RATES = [
        { key: 'slow', label: 'على مهلك', lose: -250, gain: 200 },
        { key: 'normal', label: 'عادي', lose: -500, gain: 300 },
        { key: 'fast', label: 'أسرع', lose: -750, gain: 500 }
    ];
    function suggestTargets(profile) {
        const age = Number(profile && profile.age);
        const height = Number(profile && profile.height);
        const weight = Number(profile && profile.weight);
        const sex = profile && profile.sex === 'female' ? 'female' : 'male';
        const act = ACTIVITY.find((a) => a.key === (profile && profile.activity)) || ACTIVITY[2];
        const goal = GOALS.find((g) => g.key === (profile && profile.goal)) || GOALS[1];
        const rate = RATES.find((r) => r.key === (profile && profile.rate)) || RATES[1];
        if (!(age >= 14 && age <= 90) || !(height >= 120 && height <= 230) || !(weight >= 35 && weight <= 250)) return null;
        // رجال: 10و + 6.25ط − 5س + 5 · نساء: 10و + 6.25ط − 5س − 161
        const bmr = sex === 'female'
            ? (10 * weight + 6.25 * height - 5 * age - 161)
            : (10 * weight + 6.25 * height - 5 * age + 5);
        const adj = goal.key === 'lose' ? rate.lose : (goal.key === 'gain' ? rate.gain : 0);
        let kcal = Math.round(bmr * act.factor + adj);
        kcal = Math.max(1200, Math.min(5000, kcal));
        const pMin = round(weight * goal.protein[0], 0), pMax = round(weight * goal.protein[1], 0);
        // الدهون حوالي ربع السعرات (بين 20٪ و30٪)
        const fatMin = round((kcal * 0.20) / 9, 0), fat = round((kcal * 0.25) / 9, 0), fatMax = round((kcal * 0.30) / 9, 0);
        // الكارب من الباقي: على طرف المدى بنطرح أقل/أكتر بروتين ودهون
        const carbsMin = Math.max(0, round((kcal - pMax * 4 - fatMax * 9) / 4, 0));
        const carbsMax = Math.max(0, round((kcal - pMin * 4 - fatMin * 9) / 4, 0));
        return {
            targets: {
                kcal: { min: kcal, max: kcal },
                protein: { min: pMin, max: pMax },
                carbs: { min: Math.min(carbsMin, carbsMax), max: Math.max(carbsMin, carbsMax) },
                fat: { min: fat, max: fat }
            },
            kcal: kcal,
            basis: {
                bmr: Math.round(bmr),
                tdee: Math.round(bmr * act.factor),
                activityLabel: act.label,
                goalLabel: goal.label,
                rateLabel: goal.key === 'maintain' ? '' : rate.label,
                kcalAdj: adj,
                proteinPerKg: goal.protein.slice(),
                note: 'السعرات: احتياج جسمك حسب سنك وطولك ووزنك ونوعك، مضروب في مستوى الحركة' + (adj ? (adj < 0 ? '، وناقص ' + (-adj) + ' سعرة علشان تخس' : '، وزائد ' + adj + ' سعرة علشان تزود') : '') + '. ' +
                    'البروتين: من ' + goal.protein[0] + ' لـ ' + goal.protein[1] + ' جم لكل كيلو من وزنك. الدهون حوالي ربع السعرات، والكارب من الباقي.'
            }
        };
    }
    /* زرع الأكلات الأساسية الجديدة في قاموس قديم من غير ما نكرّر اللي موجود */
    function ensureSeeds(foods, skipIds) {
        const skip = skipIds || new Set();
        const list = Array.isArray(foods) ? foods.slice() : [];
        const byId = new Set(list.map((f) => f && f.id));
        const byName = new Set(list.map((f) => norm(f && f.name)));
        const added = [];
        SEED_FOODS.forEach((seed) => {
            if (skip.has(seed.id)) return;
            const i = list.findIndex((f) => f && f.id === seed.id);
            if (i !== -1) {
                // صنف أساسي اتغيّرت قيمه في نسخة جديدة (بقى من شاتك): يتحدّث لو لسه ما اتعدلش بإيد المستخدم
                const cur = list[i];
                if (seed.seedVersion && (Number(cur.seedVersion) || 0) < seed.seedVersion && !(Number(cur.updatedAt) > 0) && (cur.source === 'seed' || cur.source === 'chat')) {
                    list[i] = Object.assign({}, cur, seed, { aliases: Array.from(new Set((seed.aliases || []).concat(cur.aliases || []))).slice(0, 12) });
                    added.push(list[i]);
                }
                return;
            }
            if (byName.has(norm(seed.name))) return;
            const copy = Object.assign({}, seed);
            list.push(copy);
            added.push(copy);
        });
        list.addedSeeds = added;
        return list;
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
        if (Array.isArray(row.recipe) && row.recipe.length) {
            base.recipe = row.recipe.map((it) => ({
                name: String(it.name || '').trim().slice(0, 80),
                foodId: it.foodId || null,
                qty: it.qty == null || it.qty === '' ? null : round(it.qty, 2),
                unit: it.unit || 'جم',
                grams: round(it.grams || 0, 1),
                kcal: Math.round(it.kcal || 0),
                protein: round(it.protein || 0, 1),
                carbs: round(it.carbs || 0, 1),
                fat: round(it.fat || 0, 1)
            })).filter((it) => it.name);
            base.recipeFinalGrams = round(row.recipeFinalGrams || 0, 1);
        }
        if (existing && existing.source === 'seed' && !row.edited && !base.recipe) return null; // ما اتغيرش: مفيش داعي نكتبه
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
            } else if (opts.dropUntouchedSeeds && (l.source === 'seed' || l.source === 'chat') && !(Number(l.updatedAt) > 0) && R.size > 0) {
                // القاموس الأساسي جاي من الشيت
            } else {
                result.push(l); toPush.push(l);
            }
        });
        R.forEach((r, id) => { if (!seen.has(id) && !queuedDel.has(id)) result.push(r); });
        return { result: result, toPush: toPush, dropQueued: dropQueued, known: new Set(R.keys()) };
    }

    return { SEED_FOODS, MEAL_TYPES, ACTIVITY, GOALS, RATES, toEnglishDigits, norm, parseNumber, round, splitMeal, readQuantity, matchFood, suggestFood, parsePiece, parseMeal, recompute, setValue, totals, dayTotals, addDays, weekDays, defaultMealType, progress, normalizeTarget, normalizeTargets, recipeTotals, recipePer100, suggestTargets, ensureSeeds, foodFromRow, findFoodByName, mergeById, DEFAULT_TARGETS, DEFAULT_PROFILE };
});
