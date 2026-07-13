/**
 * Dependency-free constants safe to import from the edge middleware. Keeping
 * these separate from session.ts prevents the DB/native modules from being
 * pulled into the edge bundle.
 */
export const COOKIE = "cid";
export const FREE_DAILY_CREDITS = 5;
