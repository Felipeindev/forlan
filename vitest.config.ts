import { fileURLToPath } from "node:url";
const p = (s: string) => fileURLToPath(new URL(s, import.meta.url));
export default { resolve: { alias: { "@": p("."), "server-only": p("tests/empty.ts") } } };
