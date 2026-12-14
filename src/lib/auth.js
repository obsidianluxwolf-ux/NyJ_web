export function isAdminUser(user) {
  const email = String(user?.email || '').replace(/\s+/g, '').toLowerCase();
  if (!email) return false;

  const allowedEmails = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((value) => value.replace(/\s+/g, '').toLowerCase())
    .filter(Boolean);

  return allowedEmails.includes(email);
}
