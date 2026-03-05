// index.js

import parseIni from "./lib/parseIni.js";
import loadIni from "./lib/loadIni.js";

/**
 * @module turbo-ini
 *
 * Entry point for the turbo-ini package.
 *
 * Provides:
 * - A default export for loading and validating INI files.
 * - A named export for parsing INI files without schema validation.
 */

/**
 * Loads and validates an INI file using a provided schema.
 *
 * This is the package's default export.
 *
 * @function
 * @name default
 * @param {string} filename - Path to the INI file to load.
 * @param {object} schema - Schema definition compatible with `turbo-schema`.
 * @returns {*} The validated and/or transformed configuration object.
 */
export default loadIni;

/**
 * Parses an INI file and returns a plain JavaScript object
 * without performing schema validation.
 *
 * @function
 * @name parseIni
 * @param {string} filename - Path to the INI file to parse.
 * @returns {object} Parsed configuration object.
 */
export { parseIni };
