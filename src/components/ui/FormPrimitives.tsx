const inputBase =
  "w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 transition-all duration-150 hover:border-slate-400 focus:border-[#0B5394] focus:ring-4 focus:ring-[#0B5394]/15 focus:outline-none";

export const uiInputCls = `h-11 min-h-[44px] py-2 ${inputBase}`;

export const uiSelectCls = `h-11 min-h-[44px] cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%230b5394' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[length:18px_18px] bg-[right_0.75rem_center] bg-no-repeat pr-10 py-2 ${inputBase}`;

export const uiTextareaCls = `min-h-[92px] py-2.5 leading-relaxed ${inputBase}`;

export const uiReadonlyInputCls =
  "h-11 min-h-[44px] w-full cursor-default rounded-xl border-2 border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-700 outline-none";

export const uiLabelCls = "text-xs font-semibold uppercase tracking-wider text-slate-600";

const btnBase =
  "inline-flex h-11 min-h-[44px] items-center justify-center gap-2 rounded-xl font-semibold shadow-sm transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

export const uiPrimaryBtnCls = `bg-[#0B5394] px-5 text-sm text-white hover:bg-[#083B6B] ${btnBase}`;

export const uiSecondaryBtnCls = `border-2 border-slate-300 bg-white px-4 text-sm text-slate-700 hover:bg-slate-50 ${btnBase}`;

export const uiSuccessBtnCls = `bg-emerald-600 px-4 text-sm text-white hover:bg-emerald-700 ${btnBase}`;

export const uiDangerBtnCls = `bg-red-600 px-4 text-sm text-white hover:bg-red-700 ${btnBase}`;
