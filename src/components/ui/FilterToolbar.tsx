import { TableToolbar } from "@/components/ui/DataTable";

/**
 * FilterToolbar: alias semantik TableToolbar untuk halaman daftar.
 * Menjaga toolbar pencarian/filter konsisten di semua menu utama.
 */
export function FilterToolbar(props: React.ComponentProps<typeof TableToolbar>) {
  return <TableToolbar {...props} />;
}
