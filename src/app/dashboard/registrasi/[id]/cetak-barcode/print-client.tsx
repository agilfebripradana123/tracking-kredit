"use client";
import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export function BarcodePrintClient({ registrationNumber }: { registrationNumber: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (svgRef.current) {
      JsBarcode(svgRef.current, registrationNumber, {
        format: "CODE128",
        width: 1.5,
        height: 45,
        fontSize: 12,
      });
    }
  }, [registrationNumber]);
  return (
    <div className="text-right">
      <svg ref={svgRef} />
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-2 rounded bg-[#1565C0] px-4 py-1.5 text-xs font-semibold text-white print:hidden"
      >
        Cetak Barcode Register
      </button>
    </div>
  );
}
