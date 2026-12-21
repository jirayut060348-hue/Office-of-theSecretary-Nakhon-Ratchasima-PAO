export function isSafeUrl(raw: string, opts: { httpsOnly?: boolean; allowHash?: boolean } = {}): boolean {
  const url = raw.trim();
  if (!url) return false;

  if (!opts.httpsOnly) {
    if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return true;
    if (opts.allowHash && url.startsWith("#")) return true;
  }

  try {
    const u = new URL(url);
    return opts.httpsOnly ? u.protocol === "https:" : u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function readUrl(
  formData: FormData,
  field: string,
  label: string,
  opts: { required?: boolean; httpsOnly?: boolean } = {},
): string | null {
  const value = String(formData.get(field) || "").trim();
  if (!value) {
    if (opts.required) throw new Error(`กรุณากรอก${label}`);
    return null;
  }
  if (!isSafeUrl(value, { httpsOnly: opts.httpsOnly })) {
    throw new Error(
      opts.httpsOnly
        ? `${label} ต้องขึ้นต้นด้วย https://`
        : `${label} ต้องขึ้นต้นด้วย http://, https:// หรือ /`,
    );
  }
  return value;
}

export function extractIframeSrc(raw: string): string {
  const value = raw.trim();
  if (!/<iframe/i.test(value)) return value;
  const m = value.match(/\ssrc\s*=\s*(["'])(.*?)\1/i) ?? value.match(/\ssrc\s*=\s*([^\s>]+)/i);
  const src = m ? (m[2] ?? m[1]) : "";
  if (!src) return value;
  return src.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

export function safeHref(raw?: string | null, opts?: { httpsOnly?: boolean; allowHash?: boolean }): string | undefined {
  return raw && isSafeUrl(raw, opts) ? raw : undefined;
}
