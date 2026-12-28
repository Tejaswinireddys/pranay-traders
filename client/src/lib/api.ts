/**
 * False on static hosting, where the Express server and its /api routes are not
 * deployed. Pages then use their built-in content instead of requesting it.
 */
export const HAS_API = import.meta.env.VITE_HAS_API !== "false";
