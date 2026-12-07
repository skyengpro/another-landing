import {NextResponse} from 'next/server';
import {origin} from '../../../downloads-origin';

// Read per request, so the origin can be set when the container starts.
export const dynamic = 'force-dynamic';

// `/en/download/linux` is the link people share. The downloads service owns the short link and redirects it to a short-lived
// presigned URL, so the landing only forwards to it. The platform is checked against a fixed list: nothing else is ever
// put in the address it redirects to.
const platforms = ['linux', 'mac', 'windows'];

export async function GET(_request: Request, {params}: {params: Promise<{locale: string; platform: string}>}) {
  const {platform} = await params;
  if (!platforms.includes(platform)) return new NextResponse(null, {status: 404});
  // 307, not 301: the target changes with every release and must not be cached for good.
  return NextResponse.redirect(`${origin()}/download/${platform}`, 307);
}
