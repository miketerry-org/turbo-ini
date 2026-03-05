// ./lib/loadini.js

import { compile } from "turbo-verify";
import parseIni from "./parseini.js";

/**
 * Loads and validates an INI file using a provided schema.
 *
 * This function:
 * 1. Parses the INI file at the given filename.
 * 2. Compiles the provided schema using `turbo-schema`.
 * 3. Executes the compiled validator against the parsed data.
 *
 * @function loadIni
 * @param {string} filename - Path to the INI file to load.
 * @param {object} schema - Schema definition compatible with `turbo-schema`.
 * @returns {*} The validated and/or transformed result returned by the compiled schema runner.
 *
 * @throws {Error} Will throw if:
 * - The file cannot be read or parsed.
 * - Schema compilation fails.
 * - Validation fails.
 *
 * @example
 * import loadIni from "./lib/loadini.js";
 *
 * const schema = {
 *   type: "object",
 *   properties: {
 *     port: { type: "number" }
 *   }
 * };
 *
 * const config = loadIni("./config.ini", schema);
 * console.log(config.port);
 */
export default function loadIni(filename, schema) {
  return compile(schema)(parseIni(filename));
}
