// Static-site data layer for the public Vercel deploy of Open Books
// Africa. The 90 researched products are embedded at build time (no
// database, no Muse runtime); submissions POST to the /api/submit
// serverless function. If storage is not configured there, the function
// answers 503 {code:"storage_unavailable"} and we throw an error whose
// message carries that code, so the form shows its email/copy fallback
// instead of faking success.
import productsJson from "../products.json";

export interface Product {
  id: number; name: string; maker: string; country: string;
  description: string; category: string; productUrl: string;
  revenueFigure: string; revenueType: string; currency: string;
  monthlyEquivUsd: number | null; dateStated: string; sourceUrl: string;
  trustLabel: string; team: string; paymentProvider: string;
  contact: string; status: string; notes: string; slug: string;
}
export interface Submission {
  id: number; kind: string; claimType: string; productName: string;
  maker: string; country: string; category: string; productUrl: string;
  revenueFigure: string; revenueType: string; paymentProvider: string;
  createdAt: string;
}
// Shape shim so App.tsx's ApiResponse<typeof api, "listDirectory"> works
// unchanged in the static build.
export type ApiResponse<_T, _K> = { products: Product[]; submissions: Submission[] };

const PRODUCTS = productsJson as Product[];

export interface SubmitPayload {
  kind: "submit" | "claim";
  claimType: string;
  productName: string; maker: string; country: string; category: string;
  productUrl: string; revenueFigure: string; revenueType: string;
  paymentProvider: string; proofUrl: string; contact: string;
}

export const api = {
  async listDirectory(_args: Record<string, never>): Promise<ApiResponse<unknown, unknown>> {
    return { products: PRODUCTS, submissions: [] };
  },
  async submitListing(payload: SubmitPayload): Promise<{ id: number }> {
    let res: Response;
    try {
      res = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      throw new Error("storage_unavailable: network error reaching /api/submit");
    }
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean; id?: number; code?: string; error?: string;
    };
    if (res.ok && data.ok) return { id: data.id ?? 0 };
    if (res.status === 503 || res.status === 429 || res.status === 404 || res.status === 405 || res.status >= 500 || data.code === "storage_unavailable") {
      throw new Error("storage_unavailable: submission storage is not configured");
    }
    throw new Error(data.error || "Couldn't save. Check the fields and try again.");
  },
};
