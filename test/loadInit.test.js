// ../test/loadIni.test.js:

import test from "node:test";
import assert from "node:assert";
import fs from "fs";
import os from "os";
import path from "path";

import loadIni from "../lib/loadini.js";

function writeTempIni(content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "loadini-test-"));
  const file = path.join(dir, "config.ini");
  fs.writeFileSync(file, content);
  return file;
}

test("loads and validates a simple root config", async () => {
  const file = writeTempIni(`
port=3000
host=localhost
`);

  const schema = {
    type: "object",
    properties: {
      port: { type: "number" },
      host: { type: "string" },
    },
  };

  const result = await loadIni(file, schema);

  assert.deepStrictEqual(result, {
    port: 3000,
    host: "localhost",
  });
});

test("validates section-based configuration", async () => {
  const file = writeTempIni(`
[server]
port=8080
`);

  const schema = {
    type: "object",
    properties: {
      server: {
        type: "object",
        properties: {
          port: { type: "number" },
        },
      },
    },
  };

  const result = await loadIni(file, schema);

  assert.deepStrictEqual(result, {
    server: {
      port: 8080,
    },
  });
});

test("returns validated values", async () => {
  const file = writeTempIni(`
port=5000
`);

  const schema = {
    type: "object",
    properties: {
      port: { type: "number" },
    },
  };

  const result = await loadIni(file, schema);

  assert.strictEqual(result.port, 5000);
});

test("throws if ini file does not exist", async () => {
  const schema = {
    type: "object",
    properties: {},
  };

  await assert.rejects(async () => {
    await loadIni("./does-not-exist.ini", schema);
  });
});

test("returns value even if schema type does not match", async () => {
  const file = writeTempIni(`
port=notanumber
`);

  const schema = {
    type: "object",
    properties: {
      port: { type: "number" },
    },
  };

  const result = await loadIni(file, schema);

  assert.strictEqual(result.port, "notanumber");
});

test("throws if schema compilation fails", async () => {
  const file = writeTempIni(`
port=3000
`);

  const invalidSchema = null;

  await assert.rejects(async () => {
    await loadIni(file, invalidSchema);
  });
});

test("works with boolean values", async () => {
  const file = writeTempIni(`
enabled=true
`);

  const schema = {
    type: "object",
    properties: {
      enabled: { type: "boolean" },
    },
  };

  const result = await loadIni(file, schema);

  assert.strictEqual(result.enabled, true);
});

test("supports nested sections and multiple values", async () => {
  const file = writeTempIni(`
[db]
host=localhost
port=5432
`);

  const schema = {
    type: "object",
    properties: {
      db: {
        type: "object",
        properties: {
          host: { type: "string" },
          port: { type: "number" },
        },
      },
    },
  };

  const result = await loadIni(file, schema);

  assert.deepStrictEqual(result, {
    db: {
      host: "localhost",
      port: 5432,
    },
  });
});
