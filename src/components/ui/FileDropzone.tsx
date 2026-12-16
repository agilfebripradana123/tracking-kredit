"use client";
import { useRef } from "react";
import { FileText, UploadCloud, X } from "lucide-react";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
export const ACCEPTED_EXTENSIONS = ".pdf,.jpg,.jpeg,.png";

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function isAllowed(file: File) {
  return (
    ACCEPTED_TYPES.includes(file.type) ||
    /\.(pdf|jpe?g|png)$/i.test(file.name)
  );
}

export function FileDropzone({
  files,
  onChange,
  onRemove,
  onReset,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  onRemove: (index: number) => void;
  onReset: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list).filter(isAllowed);
    onChange([...files, ...picked].slice(0, 20));
  }

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#0B5394]/50 bg-white/60 px-4 py-4 text-sm font-bold text-[#0B5394] transition-colors hover:border-[#0B5394] hover:bg-white sm:w-auto"
      >
        <UploadCloud className="h-5 w-5" />
        Pilih Berkas / Upload Dokumen
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS}
        className="hidden"
        aria-label="Pilih berkas kredit"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-2 text-xs text-slate-600">
        Format: PDF, JPG, JPEG, PNG • Maks. 10 MB per file
      </p>

      {files.length > 0 && (
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-700">
              {files.length} file siap diunggah • Total {formatFileSize(totalSize)}
            </p>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              <X className="h-4 w-4" /> Hapus semua
            </button>
          </div>
          <ul className="space-y-1.5">
            {files.map((file, i) => (
              <li
                key={`${file.name}-${i}`}
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <FileText className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800" title={file.name}>
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-slate-500">{formatFileSize(file.size)}</span>
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  aria-label={`Hapus ${file.name}`}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function validateFiles(files: File[]): string | null {
  for (const file of files) {
    if (!isAllowed(file)) return `File "${file.name}" tidak didukung. Gunakan PDF, JPG, JPEG, atau PNG.`;
    if (file.size > MAX_FILE_SIZE) return `File "${file.name}" melebihi 10 MB.`;
  }
  return null;
}
