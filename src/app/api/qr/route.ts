import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export async function GET(req: NextRequest) {
  const data = req.nextUrl.searchParams.get('data') || 'https://rera.mohua.gov.in/';
  const svg = await QRCode.toString(data, {
    type: 'svg',
    margin: 1,
    width: 140,
    color: {
      dark: '#141311',
      light: '#ffffff',
    },
  });

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
