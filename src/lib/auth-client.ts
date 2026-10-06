const KEY = "mailer_password";

export function getMailerPassword(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(KEY) || "";
}

export function setMailerPassword(pw: string) {
  sessionStorage.setItem(KEY, pw);
}

export function clearMailerPassword() {
  sessionStorage.removeItem(KEY);
}

/** Attach password for API calls (query + header). */
export function withAuth(url: string, init: RequestInit = {}): [string, RequestInit] {
  const pw = getMailerPassword();
  const headers = new Headers(init.headers || {});
  if (pw) headers.set("x-mailer-password", pw);
  let finalUrl = url;
  if (pw) {
    const u = new URL(url, window.location.origin);
    u.searchParams.set("password", pw);
    finalUrl = u.pathname + u.search;
  }
  return [finalUrl, { ...init, headers }];
}

export async function authFetch(url: string, init: RequestInit = {}) {
  const [finalUrl, opts] = withAuth(url, init);
  return fetch(finalUrl, opts);
}
