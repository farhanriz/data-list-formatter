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

  function compareText(left, right) {
    return left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });
  }

  function orderValues(values, type, options) {
    let ordered = options.deduplicate ? [...new Set(values)] : [...values];
    if (options.sort) {
      const numeric = type === "integer" && ordered.every((value) => INTEGER_PATTERN.test(value));
      ordered.sort(numeric ? compareIntegers : compareText);
    }
    return ordered;
  }

  function delimiterSpacing(delimiter, options) {
    return options.delimiterSpace !== false && delimiter && !/\s$/.test(delimiter) ? " " : "";
  }

  function transform(input, options = {}) {
    const lines = String(input).split(/\r?\n/).map((value, index) => ({ line: index + 1, value: value.trim() }))
      .filter((entry) => entry.value);
    let values = lines.map((entry) => entry.value);
    const type = options.type === "integer" ? "integer" : "text";
    const invalidLines = type === "integer" ? lines.filter((entry) => !INTEGER_PATTERN.test(entry.value)) : [];

    if (invalidLines.length > 0) {
      return { result: "", count: values.length, invalidValues: invalidLines.map((entry) => entry.value), invalidLines };
    }

    values = orderValues(values, type, options);

    const textWrapper = typeof options.textWrapper === "string" ? options.textWrapper : "'";
    const formattedValues = type === "text"
      ? values.map((value) => `${textWrapper}${value.replaceAll(textWrapper, textWrapper + textWrapper)}${textWrapper}`)
      : values;
    const delimiter = typeof options.delimiter === "string" ? options.delimiter : ",";

    return {
      result: formattedValues.join(delimiter + delimiterSpacing(delimiter, options)),
      count: values.length,
      invalidValues: [],
      invalidLines: []
    };
  }

  function reverse(result, options = {}) {
    const source = String(result).trim();
    if (!source) return { input: "", count: 0 };

    const delimiter = typeof options.delimiter === "string" ? options.delimiter : ",";
    const separator = delimiter + delimiterSpacing(delimiter, options);
    const type = options.type === "integer" ? "integer" : "text";
    const textWrapper = typeof options.textWrapper === "string" ? options.textWrapper : "'";
    let values;

    if (type !== "text" || !textWrapper) {
      values = source.split(separator).map((value) => value.trim()).filter(Boolean);
    } else {
      values = [];
      let position = 0;
      while (position < source.length) {
        if (!source.startsWith(textWrapper, position)) {
          values = source.split(separator).map((value) => value.trim()).filter(Boolean);
          break;
        }
        position += textWrapper.length;
        let value = "";
        let closed = false;
        while (position < source.length) {
          if (source.startsWith(textWrapper, position)) {
            if (source.startsWith(textWrapper + textWrapper, position)) {
              value += textWrapper;
              position += textWrapper.length * 2;
            } else {
              position += textWrapper.length;
              closed = true;
              break;
            }
          } else {
            value += source[position++];
          }
        }
        if (!closed) {
          values = source.split(separator).map((item) => item.trim()).filter(Boolean);
          break;
        }
        values.push(value);
        if (position === source.length) break;
        if (!separator) break;
        if (!source.startsWith(separator, position)) {
          values = source.split(separator).map((item) => item.trim()).filter(Boolean);
          break;
        }
        position += separator.length;
      }
    }
    values = orderValues(values, type, options);
    return { input: values.join("\n"), count: values.length };
  }

  const formatter = { transform, reverse };
  globalScope.DataListFormatter = formatter;
  if (typeof module !== "undefined" && module.exports) module.exports = formatter;
})(typeof window !== "undefined" ? window : globalThis);
