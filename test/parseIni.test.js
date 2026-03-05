// ./test/parseIni.test.js:

import test from "node:test";
import assert from "node:assert";
import fs from "fs";
import os from "os";
import path from "path";
import parseIniFile from "../lib/parseIni.js";

function writeTempIni(content) {
  const file = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), "ini-test-")),
    "test.ini"
  );

  fs.writeFileSync(file, content);
  return file;
}

test("throws error if file does not exist", () => {
  assert.throws(() => {
    parseIniFile("./file-that-does-not-exist.ini");
  }, /File not found/);
});

test("parses simple key value pairs", () => {
  const file = writeTempIni(`
name=John
age=30
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    name: "John",
    age: 30,
  });
});

test("ignores comments and blank lines", () => {
  const file = writeTempIni(`
# comment
; another comment

name=Jane
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    name: "Jane",
  });
});

test("parses section headers", () => {
  const file = writeTempIni(`
[database]
host=localhost
port=5432
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    database: {
      host: "localhost",
      port: 5432,
    },
  });
});

test("parses multiple sections", () => {
  const file = writeTempIni(`
[db]
host=localhost

[server]
port=8080
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    db: {
      host: "localhost",
    },
    server: {
      port: 8080,
    },
  });
});

test("handles whitespace around keys and values", () => {
  const file = writeTempIni(`
  name   =    Alice
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.name, "Alice");
});

test("removes double quoted values", () => {
  const file = writeTempIni(`
name="John Doe"
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.name, "John Doe");
});

test("removes single quoted values", () => {
  const file = writeTempIni(`
name='Jane Doe'
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.name, "Jane Doe");
});

test("coerces boolean values", () => {
  const file = writeTempIni(`
enabled=true
disabled=false
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.enabled, true);
  assert.strictEqual(result.disabled, false);
});

test("coerces numeric values", () => {
  const file = writeTempIni(`
int=42
float=3.14
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.int, 42);
  assert.strictEqual(result.float, 3.14);
});

test("supports root keys and section keys together", () => {
  const file = writeTempIni(`
name=app

[server]
port=8080
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    name: "app",
    server: {
      port: 8080,
    },
  });
});

test("merges duplicate sections", () => {
  const file = writeTempIni(`
[db]
host=localhost

[db]
port=3306
`);

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    db: {
      host: "localhost",
      port: 3306,
    },
  });
});

test("handles values containing '=' characters", () => {
  const file = writeTempIni(`
url=https://example.com?a=1&b=2
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.url, "https://example.com?a=1&b=2");
});

test("handles empty value", () => {
  const file = writeTempIni(`
empty=
`);

  const result = parseIniFile(file);

  assert.strictEqual(result.empty, "");
});

test("supports Windows CRLF line endings", () => {
  const file = writeTempIni("name=John\r\nage=40\r\n");

  const result = parseIniFile(file);

  assert.deepStrictEqual(result, {
    name: "John",
    age: 40,
  });
});
