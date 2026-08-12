"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { transform } = require("../assets/js/formatter.js");

test("formats and escapes text values", () => {
  assert.equal(transform("alpha\nO'Brien", { type: "text", delimiter: "," }).result, "'alpha', 'O''Brien'");
});

test("removes blanks and duplicates", () => {
  const output = transform("a\n\na\nb", { type: "text", delimiter: "|", deduplicate: true });
  assert.deepEqual(output, { result: "'a'| 'b'", count: 2, invalidValues: [] });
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
