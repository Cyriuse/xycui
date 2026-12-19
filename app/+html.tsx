import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, shrink-to-fit=no, viewport-fit=cover" />
        <title>[xycui] Growtopia Farm Engine & Companion Suite</title>
        <meta name="description" content="All-in-one Growtopia Farm Engine, Crafting Planner, Interactive Simulator Suite, and Event Profit Playbook." />
        <meta name="theme-color" content="#071524" />

        <ScrollViewStyleReset />

        <style dangerouslySetInnerHTML={{ __html: globalWebStyles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const globalWebStyles = `
html, body, #root {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: #071524 !important;
  color: #FFFFFF;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Menlo, monospace, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom crisp Growtopia dialog scrollbar */
::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}
::-webkit-scrollbar-track {
  background: #081a2c;
}
::-webkit-scrollbar-thumb {
  background: #1d5682;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #2a76b0;
}

/* On desktop browser, center in simulated mobile container if screen is wider than 600px */
@media (min-width: 601px) {
  body {
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #030b14;
  }
  #root {
    max-width: 440px;
    height: 100vh;
    border-left: 1.5px solid #1d5682;
    border-right: 1.5px solid #1d5682;
    box-shadow: 0 0 50px rgba(0,0,0,0.85);
  }
}
`;
