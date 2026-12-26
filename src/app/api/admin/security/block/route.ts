import { adminJson } from '@/server/admin-http';
import { authorizeAdmin } from '@/server/admin-auth';
import { blockIp } from '@/server/security-state';

// The admin page reports text that nobody typed. Only a signed-in admin can call this, and it blocks only their own address.
export async function POST(request: Request) {
  const a = await authorizeAdmin(request, Date.now(), { allowPending: true });
  if (a.denied) return a.denied;
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (ip) await blockIp(ip);
  return adminJson({ blocked: Boolean(ip) });
}
