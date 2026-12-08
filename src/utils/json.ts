/**
 * JSON.stringify for embedding inside an inline `<script>` element (JSON-LD, data islands, config
 * globals). Escapes `<`, `>` and `&` so CMS-editable text containing `</script>` or `<!--` can't
 * break out of the script element. The escaped forms are valid JSON/JS string escapes, so
 * `JSON.parse` / script evaluation yields the original text unchanged.
 */
export function serializeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
