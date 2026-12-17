import { createGlobalStyle } from "styled-components";

const GlobalStyles = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body, #root {
    margin: 0;
    padding: 0;
    min-height: 100%;
    width: 100%;
  }

  body {
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background-color: var(--color-bg, #f8fafc);
    color: var(--color-text, #0f172a);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  a {
    color: var(--color-primary, #2563eb);
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  button, input, select, textarea {
    font-family: inherit;
  }
`;

export default GlobalStyles;