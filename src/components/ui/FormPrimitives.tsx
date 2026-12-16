const inputBase =
  "w-full rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none";

export const uiInputCls = `h-11 min-h-[44px] py-2 ${inputBase}`;

export const uiSelectCls = `h-11 min-h-[44px] appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23475569' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[length:16px_16px] bg-[right_0.85rem_center] bg-no-repeat pr-10 py-2 ${inputBase}`;

export const uiTextareaCls = `min-h-[92px] py-2.5 leading-relaxed ${inputBase}`;

export const uiReadonlyInputCls =
  "h-11 min-h-[44px] w-full cursor-default rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 text-sm font-medium text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none";

export const uiLabelCls = "text-xs font-semibold uppercase tracking-wider text-slate-600";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none";

export const uiPrimaryBtnCls = `h-11 min-h-[44px] px-4 text-sm bg-primary text-white shadow-sm hover:bg-primary-dark hover:shadow ${btnBase}`;

export const uiSecondaryBtnCls = `h-11 min-h-[44px] px-4 text-sm border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 hover:shadow ${btnBase}`;

export const uiSuccessBtnCls = `h-11 min-h-[44px] px-4 text-sm border border-emerald-600 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 hover:shadow ${btnBase}`;

export const uiDangerBtnCls = `h-11 min-h-[44px] px-4 text-sm bg-red-600 text-white shadow-sm hover:bg-red-700 hover:shadow ${btnBase}`;

export const uiCompactBtnCls = `h-9 px-3 text-xs border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 ${btnBase}`;
