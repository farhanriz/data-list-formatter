# Data List Formatter

A small, dependency-free browser tool that converts values entered one per line into a delimited list. Everything runs locally in the browser; pasted data is not uploaded or saved.

## Features

- Text formatting with single-quote escaping
- Strict whole-integer validation
- Custom delimiters
- Duplicate removal and natural sorting
- Light and dark themes
- One-click clipboard copy
- Responsive, accessible interface

## Use locally

Open `index.html` in a browser. No installation or build step is required.

To run the formatter tests, use Node.js 18 or newer:

```sh
node --test
```

## Publish with GitHub Pages

1. Push the project to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)`, then save.

## Security and privacy

The application has no backend, analytics, external scripts, or network requests. Formatting preferences and the selected theme may be stored in browser local storage; pasted values are not stored.

Formatted output should not be treated as a replacement for parameterized queries. When interacting with a database, use your database driver's parameter-binding features.

## License

Licensed under the [MIT License](LICENSE).
