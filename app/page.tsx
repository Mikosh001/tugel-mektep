import { landing } from "../public/tugel/landing.js";
import Script from "next/script";

export default function Home() {
  return (
    <>
      <div id="tugel" dangerouslySetInnerHTML={{ __html: landing() }} />
      <div id="overlay" />
      <div id="toast" role="status" aria-live="polite" />
      <Script src="/tugel/app.js" type="module" strategy="afterInteractive" />
    </>
  );
}

