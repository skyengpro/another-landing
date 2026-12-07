import {ImageResponse} from 'next/og';
import {isLocale, locales} from '../site';

export const alt = 'Another';
export const size = {width: 1200, height: 630};
export const contentType = 'image/png';

const tagline = {en: 'A calm place to think, and an LLM gateway.', fr: 'Un endroit calme pour penser, et une passerelle LLM.'};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export default async function Image({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const text = tagline[isLocale(locale) ? locale : 'en'];
  return new ImageResponse(
    <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#111710', color: '#f0f4eb', padding: 80}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, width: 96, height: 96, borderRadius: 30, background: '#192118', padding: '0 16px'}}>
          <div style={{width: 64, height: 18, borderRadius: 9, background: '#f4f7ef'}}/>
          <div style={{width: 40, height: 18, borderRadius: 9, background: '#a9e2e5', marginLeft: 'auto'}}/>
        </div>
        <div style={{fontSize: 56, fontWeight: 800}}>Another</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
        <div style={{fontSize: 84, fontWeight: 800, lineHeight: 1.02, maxWidth: 980}}>{text}</div>
        <div style={{width: 160, height: 10, borderRadius: 5, background: '#345f36'}}/>
      </div>
      <div style={{fontSize: 30, color: '#a9e2e5'}}>another.camer.digital</div>
    </div>,
    {...size},
  );
}
