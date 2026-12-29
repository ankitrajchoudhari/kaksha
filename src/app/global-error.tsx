"use client";

/** The last resort, when the layout itself breaks. It uses nothing from the rest of the site, because that may be what broke. */
export default function GlobalError() {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#f7f7fa", color: "#1c1d2b", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 460, padding: 24 }}>
          <h1 style={{ fontSize: 28 }}>The site didn&apos;t load</h1>
          <p style={{ lineHeight: 1.6 }}>Your wallet and workshops are safe. Load the page again.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ padding: "12px 20px", border: 0, borderRadius: 8, background: "#5b2be0", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }}
          >
            Load again
          </button>
        </main>
      </body>
    </html>
  );
}
