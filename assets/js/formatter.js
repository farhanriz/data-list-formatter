(function exposeFormatter(globalScope) {
  "use strict";

  const INTEGER_PATTERN = /^[+-]?\d+$/;

  function compareIntegers(left, right) {
    const leftSign = left.startsWith("-") ? -1 : 1;
    const rightSign = right.startsWith("-") ? -1 : 1;
    if (leftSign !== rightSign) return leftSign - rightSign;

    const normalize = (value) => value.replace(/^[+-]?0+(?=\d)/, "").replace(/^\+/, "");
    const normalizedLeft = normalize(left);
    const normalizedRight = normalize(right);
    const lengthDifference = normalizedLeft.replace("-", "").length - normalizedRight.replace("-", "").length;

    if (lengthDifference !== 0) return lengthDifference * leftSign;
    return normalizedLeft.localeCompare(normalizedRight) * leftSign;
  }

  function transform(input, options = {}) {
    let values = String(input).split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    const type = options.type === "integer" ? "integer" : "text";
    const invalidValues = type === "integer" ? values.filter((value) => !INTEGER_PATTERN.test(value)) : [];

    if (invalidValues.length > 0) {
      return { result: "", count: values.length, invalidValues };
    }

    if (options.deduplicate) values = [...new Set(values)];
    if (options.sort) {
      values.sort(type === "integer"
        ? compareIntegers
        : (left, right) => left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" }));
    }

    const formattedValues = type === "text"
      ? values.map((value) => `'${value.replaceAll("'", "''")}'`)
      : values;
    const delimiter = typeof options.delimiter === "string" ? options.delimiter : ",";
    const spacing = delimiter && !/\s$/.test(delimiter) ? " " : "";

    return {
      result: formattedValues.join(delimiter + spacing),
      count: values.length,
      invalidValues: []
    };
  }

  const formatter = { transform };
  globalScope.DataListFormatter = formatter;
  if (typeof module !== "undefined" && module.exports) module.exports = formatter;
})(typeof window !== "undefined" ? window : globalThis);
