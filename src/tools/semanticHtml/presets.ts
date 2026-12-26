import type { PresetId, PresetOption, QuickSample, ThemeMode } from './types';

export const PRESET_OPTIONS: PresetOption[] = [
  {
    id: 'auto',
    label: 'تشخیص خودکار',
    description: 'انتخاب هوشمند بهترین قالب بر اساس متن یا تصویر شما',
    recommendedTheme: 'dark',
  },
  {
    id: 'assignment',
    label: 'صورت تکلیف',
    description: 'کارت گام‌به‌گام همراه با بج مهلت تحویل و کادر یادآوری',
    recommendedTheme: 'dark',
  },
  {
    id: 'schedule',
    label: 'برنامه بازشونده',
    description: 'اکاردئون رنگی پایه‌ها یا بخش‌ها با برچسب‌های خوانا',
    recommendedTheme: 'light',
  },
  {
    id: 'announcement',
    label: 'اطلاعیه و راهنما',
    description: 'کارت منظم برای اطلاعیه‌ها، پروژه‌ها و جدول معیارها',
    recommendedTheme: 'light',
  },
];

export const QUICK_SAMPLES: QuickSample[] = [
  {
    id: 'sample-assignment',
    label: 'نمونه صورت تکلیف',
    preset: 'assignment',
    recommendedTheme: 'dark',
    text: `تکلیف هفته چهارم درس علوم تجربی — پایه هشتم
مهلت تحویل: چهارشنبه ۲۴ اردیبهشت ساعت ۱۸:۰۰
سلام دانش‌آموزان عزیز! در این فعالیت قرار است یک آزمایش ساده درباره فشار هوا انجام دهید و گزارش کوتاه آن را در مودل بارگذاری کنید.

گام ۱: مطالعه فصل یازدهم کتاب درسی (صفحات ۹۶ تا ۱۰۲) و یادداشت نکات اصلی در دفتر علوم.
گام ۲: انجام آزمایش «لیوان و مقوا» با همکاری یکی از اعضای خانواده و گرفتن دو عکس واضح از مراحل کار.
گام ۳: نوشتن گزارش یک‌صفحه‌ای شامل هدف آزمایش، وسایل لازم، مشاهده و نتیجه‌گیری.
گام ۴ (مهم - تحویل فایل): گزارش را با فرمت PDF و نام‌گذاری «نام‌خانوادگی-کلاس» در همین صفحه بارگذاری کنید.

نکته مهم: اگر به دلیل محدودیت حجم، عکس‌ها داخل فایل PDF جای نگرفتند، کیفیت تصاویر را کاهش دهید تا حجم کل فایل کمتر از ۱۰ مگابایت باشد.
موفق و پرانرژی باشید!`,
  },
  {
    id: 'sample-schedule',
    label: 'نمونه برنامه هفتگی',
    preset: 'schedule',
    recommendedTheme: 'light',
    text: `برنامه هفتگی کلاس‌های فوق‌برنامه و جبرانی — هفته دوم خردادماه

پایه هفتم (روزهای شنبه و دوشنبه)
زنگ اول (۱۵:۰۰ تا ۱۶:۰۰): ریاضی تقویتی، کارگاه خلاقیت
زنگ دوم (۱۶:۱۵ تا ۱۷:۱۵): علوم آزمایشگاهی، زبان انگلیسی

پایه هشتم (روزهای یکشنبه و سه‌شنبه)
زنگ اول (۱۵:۰۰ تا ۱۶:۰۰): نگارش و ادبیات، ریاضی پیشرفته
زنگ دوم (۱۶:۱۵ تا ۱۷:۱۵): کار با رایانه، مطالعه گروهی علوم

پایه نهم (روزهای شنبه، دوشنبه و چهارشنبه)
زنگ اول (۱۵:۰۰ تا ۱۶:۰۰): آمادگی آزمون ریاضی، فارسی
زنگ دوم (۱۶:۱۵ تا ۱۷:۱۵): شیمی و فیزیک کاربردی، رفع اشکال عمومی

یادآوری: لطفاً ۱۰ دقیقه پیش از شروع کلاس در محیط آموزش مجازی حضور داشته باشید و دفترچه تمرین همان درس را همراه بیاورید.`,
  },
  {
    id: 'sample-announcement',
    label: 'نمونه اطلاعیه پروژه',
    preset: 'announcement',
    recommendedTheme: 'light',
    text: `راهنمای پروژه گروهی «پژوهش سبز» — نیم‌سال دوم
وضعیت: ویژه دانش‌آموزان دوره اول متوسطه

هدف پروژه: بررسی راهکارهای کاهش مصرف آب و برق در منزل و مدرسه و ارائه پیشنهادهای عملی.
اعضای هر گروه: ۳ تا ۴ نفر از یک کلاس

معیارهای ارزیابی:
- دقت در جمع‌آوری اطلاعات و منابع معتبر: ۳۰ درصد
- خلاقیت در ارائه راهکارهای اجرایی: ۳۰ درصد
- همکاری گروهی و تقسیم وظایف: ۲۰ درصد
- کیفیت ارائه شفاهی و صفحه‌آرایی گزارش: ۲۰ درصد

مهلت تحویل پوستر نهایی: پنج‌شنبه ۱۰ خردادماه
توجه: از کپی کردن مستقیم مطالب از اینترنت خودداری کنید؛ گزارش باید حاصل برداشت و تحقیق گروه باشد.
با آرزوی موفقیت برای همه گروه‌های پژوهشی مدرسه نیک‌پرور.`,
  },
];

export const REFINEMENT_SUGGESTIONS = [
  'رنگ‌ها را ملایم‌تر کن',
  'تاریخ مهلت را پررنگ‌تر کن',
  'بخش اول به‌صورت پیش‌فرض باز باشد',
  'فاصله بین کارت‌ها را بیشتر کن',
];

/**
 * Clean reference preview templates so teachers can visually preview how each
 * preset looks in both dark and light themes before running their first generation.
 */
export function getTemplatePreviewHtml(
  preset: Exclude<PresetId, 'auto'>,
  theme: ThemeMode,
): string {
  if (preset === 'assignment') {
    if (theme === 'dark') {
      return `<div dir="rtl" style="background-color: #0f1f33; color: #e2e8f0; border-radius: 12px; border-right: 5px solid #1dbdf2; padding: 24px; line-height: 1.85; text-align: right;">
  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px;">
    <h2 style="margin: 0; color: #38bdf8; font-size: 20px; font-weight: 700;">تکلیف هفته چهارم علوم تجربی — پایه هشتم</h2>
    <span style="display: inline-block; padding: 5px 14px; border-radius: 999px; border: 1px solid #f59e0b; background-color: rgba(245, 158, 11, 0.14); color: #fde68a; font-size: 13px; font-weight: 600;">مهلت تحویل: چهارشنبه ۲۴ اردیبهشت</span>
  </div>
  <hr style="border: none; border-top: 1px solid #273c57; margin: 16px 0;" />
  <p style="margin: 0 0 18px 0; color: #cbd5e1; font-size: 15px;">دانش‌آموزان عزیز سلام! در این فعالیت یک آزمایش کوتاه درباره فشار هوا انجام می‌دهید و گزارش آن را در مودل بارگذاری می‌کنید.</p>
  <div style="background-color: #1b2a3d; border-radius: 10px; border-right: 4px solid #1dbdf2; padding: 14px 16px; margin-bottom: 12px;">
    <strong style="color: #38bdf8; display: block; margin-bottom: 4px;">گام ۱: مطالعه و یادداشت‌برداری</strong>
    <span style="color: #e2e8f0; font-size: 14px;">صفحات ۹۶ تا ۱۰۲ کتاب درسی را با دقت بخوانید و نکات کلیدی را یادداشت کنید.</span>
  </div>
  <div style="background-color: #1b2a3d; border-radius: 10px; border-right: 4px solid #1dbdf2; padding: 14px 16px; margin-bottom: 12px;">
    <strong style="color: #38bdf8; display: block; margin-bottom: 4px;">گام ۲: انجام آزمایش در منزل</strong>
    <span style="color: #e2e8f0; font-size: 14px;">آزمایش لیوان و مقوا را انجام دهید و دو تصویر واضح از مراحل کار تهیه کنید.</span>
  </div>
  <div style="background-color: #1b2a3d; border-radius: 10px; border-right: 4px solid #f59e0b; padding: 14px 16px; margin-bottom: 18px;">
    <strong style="color: #fbbf24; display: block; margin-bottom: 4px;">گام ۳ (مهم): بارگذاری فایل گزارش</strong>
    <span style="color: #fef3c7; font-size: 14px;">گزارش یک‌صفحه‌ای خود را با قالب PDF در همین صفحه ارسال کنید.</span>
  </div>
  <div style="background-color: #15293d; border: 1px dashed #3b82f6; border-radius: 10px; padding: 14px 16px; margin-bottom: 16px;">
    <strong style="color: #93c5fd; font-size: 14px;">نکته و یادآوری:</strong>
    <p style="margin: 6px 0 0 0; color: #dbeafe; font-size: 14px;">حجم نهایی فایل باید کمتر از ۱۰ مگابایت باشد تا به راحتی در سامانه بارگذاری شود.</p>
  </div>
  <p style="margin: 0; color: #cbd5e1; font-size: 14px; font-weight: 500;">موفق و پرانرژی باشید!</p>
</div>`;
    }
    return `<div dir="rtl" style="background-color: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px; border-right: 5px solid #0284c7; padding: 24px; line-height: 1.85; text-align: right; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);">
  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px;">
    <h2 style="margin: 0; color: #0369a1; font-size: 20px; font-weight: 700;">تکلیف هفته چهارم علوم تجربی — پایه هشتم</h2>
    <span style="display: inline-block; padding: 5px 14px; border-radius: 999px; border: 1px solid #f59e0b; background-color: #fef3c7; color: #92400e; font-size: 13px; font-weight: 600;">مهلت تحویل: چهارشنبه ۲۴ اردیبهشت</span>
  </div>
  <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
  <p style="margin: 0 0 18px 0; color: #334155; font-size: 15px;">دانش‌آموزان عزیز سلام! در این فعالیت یک آزمایش کوتاه درباره فشار هوا انجام می‌دهید و گزارش آن را در مودل بارگذاری می‌کنید.</p>
  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; border-right: 4px solid #0284c7; padding: 14px 16px; margin-bottom: 12px;">
    <strong style="color: #0369a1; display: block; margin-bottom: 4px;">گام ۱: مطالعه و یادداشت‌برداری</strong>
    <span style="color: #334155; font-size: 14px;">صفحات ۹۶ تا ۱۰۲ کتاب درسی را با دقت بخوانید و نکات کلیدی را یادداشت کنید.</span>
  </div>
  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; border-right: 4px solid #0284c7; padding: 14px 16px; margin-bottom: 12px;">
    <strong style="color: #0369a1; display: block; margin-bottom: 4px;">گام ۲: انجام آزمایش در منزل</strong>
    <span style="color: #334155; font-size: 14px;">آزمایش لیوان و مقوا را انجام دهید و دو تصویر واضح از مراحل کار تهیه کنید.</span>
  </div>
  <div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; border-right: 4px solid #d97706; padding: 14px 16px; margin-bottom: 18px;">
    <strong style="color: #92400e; display: block; margin-bottom: 4px;">گام ۳ (مهم): بارگذاری فایل گزارش</strong>
    <span style="color: #78350f; font-size: 14px;">گزارش یک‌صفحه‌ای خود را با قالب PDF در همین صفحه ارسال کنید.</span>
  </div>
  <div style="background-color: #f0f9ff; border: 1px dashed #3b82f6; border-radius: 10px; padding: 14px 16px; margin-bottom: 16px;">
    <strong style="color: #1d4ed8; font-size: 14px;">نکته و یادآوری:</strong>
    <p style="margin: 6px 0 0 0; color: #1e3a8a; font-size: 14px;">حجم نهایی فایل باید کمتر از ۱۰ مگابایت باشد تا به راحتی در سامانه بارگذاری شود.</p>
  </div>
  <p style="margin: 0; color: #334155; font-size: 14px; font-weight: 500;">موفق و پرانرژی باشید!</p>
</div>`;
  }

  if (preset === 'schedule') {
    const isDark = theme === 'dark';
    const outerBg = isDark ? '#0f1f33' : '#f8fafc';
    const outerBorder = isDark ? '#273c57' : '#e2e8f0';
    const cardBg = isDark ? '#1b2a3d' : '#ffffff';
    const cardText = isDark ? '#e2e8f0' : '#1e293b';
    const pillBg = isDark ? '#1e3a5f' : '#dbeafe';
    const pillText = isDark ? '#dbeafe' : '#1e3a8a';
    const noteBg = isDark ? '#15293d' : '#e0f2fe';
    const noteText = isDark ? '#e0f2fe' : '#0c4a6e';

    return `<div dir="rtl" style="background-color: ${outerBg}; border: 1px solid ${outerBorder}; border-radius: 14px; overflow: hidden; line-height: 1.8; text-align: right;">
  <div style="background-color: #162d50; padding: 20px; text-align: center;">
    <h2 style="margin: 0 0 10px 0; color: #ffffff; font-size: 20px; font-weight: 700;">برنامه کلاس‌های فوق‌برنامه و جبرانی</h2>
    <span style="display: inline-block; background-color: #f59e0b; color: #1f1300; font-size: 13px; font-weight: 700; padding: 4px 14px; border-radius: 999px;">هفته دوم خردادماه</span>
  </div>
  <div style="padding: 16px;">
    <details open style="margin-bottom: 12px; border-radius: 10px; overflow: hidden; border: 1px solid ${outerBorder};">
      <summary style="background-color: #1ed48f; color: #06281c; padding: 12px 16px; font-weight: 700; font-size: 15px; cursor: pointer;">پایه هفتم — شنبه و دوشنبه</summary>
      <div style="background-color: ${cardBg}; color: ${cardText}; padding: 14px;">
        <div style="background-color: #1e293b; color: #ffffff; padding: 8px 12px; border-radius: 6px; font-size: 14px; font-weight: 600; margin-bottom: 10px;">زمان‌بندی جلسات</div>
        <div style="margin-bottom: 10px; font-size: 14px;">
          <strong style="margin-left: 8px;">زنگ اول (۱۵:۰۰ تا ۱۶:۰۰):</strong>
          <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">ریاضی تقویتی</span>
          <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">کارگاه خلاقیت</span>
        </div>
        <div style="font-size: 14px;">
          <strong style="margin-left: 8px;">زنگ دوم (۱۶:۱۵ تا ۱۷:۱۵):</strong>
          <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">علوم آزمایشگاهی</span>
          <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">زبان انگلیسی</span>
        </div>
      </div>
    </details>
    <details style="margin-bottom: 12px; border-radius: 10px; overflow: hidden; border: 1px solid ${outerBorder};">
      <summary style="background-color: #00c2df; color: #06242b; padding: 12px 16px; font-weight: 700; font-size: 15px; cursor: pointer;">پایه هشتم — یکشنبه و سه‌شنبه</summary>
      <div style="background-color: ${cardBg}; color: ${cardText}; padding: 14px; font-size: 14px;">
        <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">نگارش و ادبیات</span>
        <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">ریاضی پیشرفته</span>
        <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">کار با رایانه</span>
      </div>
    </details>
    <details style="margin-bottom: 14px; border-radius: 10px; overflow: hidden; border: 1px solid ${outerBorder};">
      <summary style="background-color: #d4a017; color: #261d03; padding: 12px 16px; font-weight: 700; font-size: 15px; cursor: pointer;">پایه نهم — شنبه، دوشنبه و چهارشنبه</summary>
      <div style="background-color: ${cardBg}; color: ${cardText}; padding: 14px; font-size: 14px;">
        <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">آمادگی آزمون ریاضی</span>
        <span style="display: inline-block; background-color: ${pillBg}; color: ${pillText}; padding: 3px 10px; border-radius: 999px; font-size: 13px; margin: 2px;">شیمی و فیزیک کاربردی</span>
      </div>
    </details>
    <div style="background-color: ${noteBg}; color: ${noteText}; border-radius: 8px; padding: 12px 16px; font-size: 14px;">
      <strong>یادآوری:</strong> لطفاً ۱۰ دقیقه پیش از آغاز کلاس در محیط آموزش مجازی حضور داشته باشید.
    </div>
  </div>
</div>`;
  }

  // Announcement / Guide
  if (theme === 'dark') {
    return `<div dir="rtl" style="background-color: #0f1f33; color: #e2e8f0; border: 1px solid #273c57; border-radius: 14px; padding: 24px; line-height: 1.85; text-align: right;">
  <span style="display: inline-block; background-color: #312e81; color: #e0e7ff; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-bottom: 12px;">راهنمای پروژه گروهی</span>
  <h2 style="margin: 0 0 10px 0; color: #c7d2fe; font-size: 20px; font-weight: 700;">پروژه «پژوهش سبز» — نیم‌سال دوم</h2>
  <p style="margin: 0 0 18px 0; color: #cbd5e1; font-size: 15px;">هدف این پروژه بررسی راهکارهای عملی کاهش مصرف آب و برق در منزل و مدرسه است.</p>
  <h3 style="margin: 0 0 10px 0; color: #a5b4fc; font-size: 16px; font-weight: 700;">معیارهای ارزیابی</h3>
  <div style="overflow-x: auto; margin-bottom: 18px;">
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; min-width: 320px;">
      <thead>
        <tr style="background-color: #1e293b; color: #f8fafc;">
          <th style="padding: 10px 12px; border: 1px solid #334155; text-align: right;">شاخص ارزیابی</th>
          <th style="padding: 10px 12px; border: 1px solid #334155; text-align: center;">سهم از نمره</th>
        </tr>
      </thead>
      <tbody>
        <tr style="background-color: #0f1f33;">
          <td style="padding: 10px 12px; border: 1px solid #273c57;">دقت در جمع‌آوری اطلاعات و منابع</td>
          <td style="padding: 10px 12px; border: 1px solid #273c57; text-align: center;">۳۰٪</td>
        </tr>
        <tr style="background-color: #15293d;">
          <td style="padding: 10px 12px; border: 1px solid #273c57;">خلاقیت در ارائه راهکارها</td>
          <td style="padding: 10px 12px; border: 1px solid #273c57; text-align: center;">۳۰٪</td>
        </tr>
        <tr style="background-color: #0f1f33;">
          <td style="padding: 10px 12px; border: 1px solid #273c57;">همکاری گروهی و ارائه نهایی</td>
          <td style="padding: 10px 12px; border: 1px solid #273c57; text-align: center;">۴۰٪</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div style="background-color: #064e3b; color: #d1fae5; border-right: 4px solid #10b981; border-radius: 8px; padding: 12px 16px; font-size: 14px;">
    <strong>مهلت تحویل:</strong> پنج‌شنبه ۱۰ خردادماه — با آرزوی موفقیت برای همه گروه‌ها.
  </div>
</div>`;
  }

  return `<div dir="rtl" style="background-color: #ffffff; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 14px; padding: 24px; line-height: 1.85; text-align: right; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);">
  <span style="display: inline-block; background-color: #eef2ff; color: #3730a3; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-bottom: 12px;">راهنمای پروژه گروهی</span>
  <h2 style="margin: 0 0 10px 0; color: #1e1b4b; font-size: 20px; font-weight: 700;">پروژه «پژوهش سبز» — نیم‌سال دوم</h2>
  <p style="margin: 0 0 18px 0; color: #475569; font-size: 15px;">هدف این پروژه بررسی راهکارهای عملی کاهش مصرف آب و برق در منزل و مدرسه است.</p>
  <h3 style="margin: 0 0 10px 0; color: #4f46e5; font-size: 16px; font-weight: 700;">معیارهای ارزیابی</h3>
  <div style="overflow-x: auto; margin-bottom: 18px;">
    <table style="width: 100%; border-collapse: collapse; font-size: 14px; min-width: 320px;">
      <thead>
        <tr style="background-color: #eef2ff; color: #312e81;">
          <th style="padding: 10px 12px; border: 1px solid #c7d2fe; text-align: right;">شاخص ارزیابی</th>
          <th style="padding: 10px 12px; border: 1px solid #c7d2fe; text-align: center;">سهم از نمره</th>
        </tr>
      </thead>
      <tbody>
        <tr style="background-color: #ffffff;">
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0;">دقت در جمع‌آوری اطلاعات و منابع</td>
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0; text-align: center;">۳۰٪</td>
        </tr>
        <tr style="background-color: #f8fafc;">
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0;">خلاقیت در ارائه راهکارها</td>
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0; text-align: center;">۳۰٪</td>
        </tr>
        <tr style="background-color: #ffffff;">
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0;">همکاری گروهی و ارائه نهایی</td>
          <td style="padding: 10px 12px; border: 1px solid #e2e8f0; text-align: center;">۴۰٪</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div style="background-color: #ecfdf5; color: #065f46; border-right: 4px solid #10b981; border-radius: 8px; padding: 12px 16px; font-size: 14px;">
    <strong>مهلت تحویل:</strong> پنج‌شنبه ۱۰ خردادماه — با آرزوی موفقیت برای همه گروه‌ها.
  </div>
</div>`;
}
