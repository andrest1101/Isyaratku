/**
 * Mengganti token `{nama}` pada teks konten dengan nilai yang diberikan.
 * Token yang tidak dikenal dibiarkan apa adanya agar kesalahan konten terlihat.
 */
export function formatCopy(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}
