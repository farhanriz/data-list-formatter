"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { transform } = require("../assets/js/formatter.js");

test("formats and escapes text values", () => {
  assert.equal(transform("alpha\nO'Brien", { type: "text", delimiter: "," }).result, "'alpha', 'O''Brien'");
});

test("supports a custom text wrapper", () => {
  const output = transform('alpha\nHe said "hello"', { type: "text", delimiter: ",", textWrapper: '"' });
  assert.equal(output.result, '"alpha", "He said ""hello"""');
});

test("reverses formatted text into one value per line", () => {
  const output = require("../assets/js/formatter.js").reverse("'alpha', 'O''Brien'", { type: "text", delimiter: "," });
  assert.deepEqual(output, { input: "alpha\nO'Brien", count: 2 });
});

test("reverses values with a custom text wrapper", () => {
  const output = require("../assets/js/formatter.js").reverse('"alpha", "He said ""hello"""', { type: "text", delimiter: ",", textWrapper: '"' });
  assert.deepEqual(output, { input: 'alpha\nHe said "hello"', count: 2 });
});

test("removes blanks and duplicates", () => {
  const output = transform("a\n\na\nb", { type: "text", delimiter: "|", deduplicate: true });
  assert.deepEqual(output, { result: "'a'| 'b'", count: 2, invalidValues: [], invalidLines: [] });
});

test("sorts integers without losing precision", () => {
  const output = transform("9007199254740993\n2\n-10", { type: "integer", delimiter: ",", sort: true });
  assert.equal(output.result, "-10, 2, 9007199254740993");
});

test("rejects non-integer values instead of emitting them", () => {
  const output = transform("12\n1); DROP TABLE users;--", { type: "integer", delimiter: "," });
  assert.equal(output.result, "");
  assert.deepEqual(output.invalidValues, ["1); DROP TABLE users;--"]);
});

test("supports CRLF input and a delimiter that already has spacing", () => {
  const output = transform("one\r\ntwo", { type: "text", delimiter: "; " });
  assert.equal(output.result, "'one'; 'two'");
});

test("reverse removes duplicates and sorts when requested", () => {
  const { reverse } = require("../assets/js/formatter.js");
  const output = reverse("'b', 'a', 'b', 'a10', 'a2'", { type: "text", delimiter: ",", deduplicate: true, sort: true });
  assert.deepEqual(output, { input: "a\na2\na10\nb", count: 4 });
});

test("reverse sorts integers numerically", () => {
  const { reverse } = require("../assets/js/formatter.js");
  const output = reverse("10, -3, 2", { type: "integer", delimiter: ",", sort: true });
  assert.deepEqual(output, { input: "-3\n2\n10", count: 3 });
});

test("reports the line number of each invalid integer", () => {
  const output = transform("12\n\n12a\n3\n1.5", { type: "integer", delimiter: "," });
  assert.deepEqual(output.invalidLines, [{ line: 3, value: "12a" }, { line: 5, value: "1.5" }]);
});

test("can omit the space after the delimiter", () => {
  const { reverse } = require("../assets/js/formatter.js");
  const options = { type: "text", delimiter: ",", delimiterSpace: false };
  assert.equal(transform("a\nb", options).result, "'a','b'");
  assert.deepEqual(reverse("'a','b'", options), { input: "a\nb", count: 2 });
});
