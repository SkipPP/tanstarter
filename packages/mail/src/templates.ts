const escapeHtmlAttribute = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function verificationEmailHtml(url: string): string {
  return `<p>Verify your email by clicking <a href="${escapeHtmlAttribute(url)}">here</a></p>`;
}

export function resetPasswordEmailHtml(url: string): string {
  return `<p>Reset your password by clicking <a href="${escapeHtmlAttribute(url)}">here</a></p>`;
}
