// src/services/apiDebug.js

function safeJsonParse(text) {
    try {
        return text ? JSON.parse(text) : null;
    } catch (e) {
        return { __parseError: String(e), __raw: text };
    }
}

export async function debugFetch(url, options = {}) {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const method = (options.method || "GET").toUpperCase();

    console.groupCollapsed(`🌐 [${id}] ${method} ${url}`);
    console.log("➡️ options:", options);

    const started = performance.now();

    try {
        const res = await fetch(url, options);
        const ms = Math.round(performance.now() - started);

        // Clone response so we can read body safely
        const clone = res.clone();
        const text = await clone.text();

        // Headers readable
        const headers = {};
        res.headers.forEach((v, k) => (headers[k] = v));

        console.log("✅ status:", res.status, res.statusText, `(${ms}ms)`);
        console.log("📦 response headers:", headers);
        console.log("📄 raw body:", text);

        const json = safeJsonParse(text);
        console.log("🧩 parsed:", json);

        console.groupEnd();

        // Return both normal response + parsed data
        return { res, text, data: json };
    } catch (err) {
        const ms = Math.round(performance.now() - started);
        console.error("❌ fetch error:", err, `(${ms}ms)`);
        console.groupEnd();
        throw err;
    }
}
