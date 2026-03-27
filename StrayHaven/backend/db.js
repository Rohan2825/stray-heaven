// Legacy compatibility wrapper.
// Keep a single canonical DB implementation in src/db.js.
export { default, query, healthcheck } from "./src/db.js";