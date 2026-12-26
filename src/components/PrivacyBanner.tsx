import { ShieldAlert } from 'lucide-react';

export function PrivacyBanner() {
  return (
    <div
      role="note"
      aria-label="نکته حریم خصوصی"
      className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-sm leading-relaxed text-amber-950"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
      <p className="m-0">
        در کلید رایگان احتمال استفاده از داده‌ها برای بهبود مدل وجود دارد؛ لطفاً کد ملی، شماره تماس یا اسامی همراه با نمره/موارد انضباطی دانش‌آموزان را ارسال نکنید.
      </p>
    </div>
  );
}
