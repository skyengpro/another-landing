import {ImageResponse} from 'next/og';
import {isLocale, locales} from '../site';

export const alt = 'Another';
export const size = {width: 1200, height: 630};
export const contentType = 'image/png';

const tagline = {en: 'A calm place to think, and an LLM gateway.', fr: 'Un endroit calme pour penser, et une passerelle LLM.'};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

// The Swiss spec on a card: night page, a 1px rule, a flat headline in tight grotesk type, one green block. The image generator
// ships only regular and bold weights of its own sans, so the headline is bold here; no gradient, no shadow, no rounded panel.
export default async function Image({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const text = tagline[isLocale(locale) ? locale : 'en'];
  return new ImageResponse(
    <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#111710', color: '#edf3e9', padding: '64px 72px'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #edf3e9', paddingBottom: 28}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, width: 64, height: 64, borderRadius: 16, background: '#0b0f0a', border: '2px solid #2c382c', padding: '0 14px'}}>
            <div style={{width: 36, height: 9, background: '#f4f7ef', borderRadius: 4}}/>
            <div style={{width: 27, height: 9, background: '#a9e2e5', borderRadius: 4}}/>
          </div>
          <div style={{fontSize: 44, fontWeight: 700, letterSpacing: '-0.03em'}}>Another</div>
        </div>
        <div style={{fontSize: 22, color: '#a7b6a5', letterSpacing: '0.06em', textTransform: 'uppercase'}}>LLM gateway · alpha</div>
      </div>
      <div style={{display: 'flex', fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.05em', maxWidth: 1040}}>{text}</div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', fontSize: 26, color: '#a9e2e5', letterSpacing: '0.04em'}}>another.camer.digital</div>
        <div style={{display: 'flex', width: 192, height: 16, background: '#345f36'}}/>
      </div>
    </div>,
    {...size},
  );
}
