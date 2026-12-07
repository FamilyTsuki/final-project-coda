const API_URL = import.meta.env.VITE_API_URL || "/api";

export type BeaconLogCategory =
    | "auth"
    | "securite"
    | "audit"
    | "bourse"
    | "commande"
    | "journal";

/**
 * Envoie un log au backend sans bloquer l'interface
 * Utilise navigator.sendBeacon() avec un Blob JSON, et fetch en secours.
 */

export function sendLogBeacon(
    category: BeaconLogCategory,
    payload: Record<string, unknown>,
): boolean {
    const url = `${API_URL}/logs/beacon`;
    const body = JSON.stringify({ category, payload });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([body], { type: "application/json" });
        return navigator.sendBeacon(url, blob);
    }

    // Secours si le navigateur ne supporte pas sendBeacon
    void fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        keepalive: true,
        body,
    }).catch(() => { });
    return true;
} 