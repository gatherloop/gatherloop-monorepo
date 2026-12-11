export function getE2ECredentials(): { username: string; password: string } {
  const username = process.env['E2E_USERNAME'];
  const password = process.env['E2E_PASSWORD'];
  if (!username || !password) {
    throw new Error(
      'E2E_USERNAME and E2E_PASSWORD must be set (see apps/order-web-e2e/.env.example)'
    );
  }
  return { username, password };
}
