const BASE_URL = "http://localhost:8155/api/koppel-db";
const DEBUG = true;

async function parseJson(res) {
    const text = await res.text();
    try {
        return text ? JSON.parse(text) : null;
    } catch {
        return text || null;
    }
}

function errorFrom(res, data) {
    const msg =
        (data && (data.message || data.error)) ||
        (typeof data === "string" ? data : "") ||
        `${res.status} ${res.statusText}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    return err;
}

/** ✅ LOG helper */
async function loggedFetch(url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const start = performance.now();

    if (!DEBUG) {
        const res = await fetch(url, options);
        const data = await parseJson(res);
        if (!res.ok) throw errorFrom(res, data);
        return data;
    }

    console.groupCollapsed(`[koppelDbApi] ${method} ${url}`);
    try {
        // request logging
        console.log("options:", {
            ...options,
            body: undefined, // body apart loggen (mooier)
        });

        if (options.headers) console.log("request headers:", options.headers);

        if (options.body != null) {
            // probeer JSON body netjes te loggen
            try {
                console.log("request body (json):", JSON.parse(options.body));
            } catch {
                console.log("request body (raw):", options.body);
            }
        }

        const res = await fetch(url, options);
        const data = await parseJson(res);

        // response logging
        console.log("status:", res.status, res.statusText);
        console.log("content-type:", res.headers.get("content-type"));
        console.log("response:", data);
        console.log("took(ms):", Math.round(performance.now() - start));

        if (!res.ok) throw errorFrom(res, data);
        return data;
    } catch (e) {
        console.error("ERROR:", e);
        if (e?.data) console.error("ERROR response data:", e.data);
        throw e;
    } finally {
        console.groupEnd();
    }
}

/** (debug) laatste per genericId */
export async function fetchPreferredNavParts() {
    return loggedFetch(`${BASE_URL}/preferred-nav-parts`);
}

/** ✅ BELANGRIJK: alle links + naam/omschrijving voor de huidige rows */
export async function fetchPreferredNavPartsFor(genericIds) {
    return loggedFetch(`${BASE_URL}/preferred-nav-parts/for`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(genericIds || []),
    });
}

export async function savePreferredNavPart(payload) {
    return loggedFetch(`${BASE_URL}/preferred-nav-part`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
}
