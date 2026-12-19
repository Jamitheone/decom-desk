import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Web shell: phone viewport, never indexed (the Vercel header says the same), page background matches the app so no white flash.
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <meta name="color-scheme" content="light dark" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#0e1530" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <title>Decom Desk</title>
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: 'body{background:#dfe4ec}@media(prefers-color-scheme:dark){body{background:#050b15}}' }} />
      </head>
      <body>{children}<script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'));" }} /></body>
    </html>
  );
}
