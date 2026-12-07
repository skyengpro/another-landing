import Link from 'next/link';
import {ui} from '../i18n';
import {perHour, perMillion, tokens, type Model} from '../models';
import type {Locale} from '../site';
import {card, ink, muted} from './ui';

const th = 'px-4 py-3 text-left text-[.72rem] font-extrabold uppercase tracking-[.1em] text-[#617062] dark:text-[#b5c0b2]';
// Context and cached input are left out below the `sm` breakpoint, so the prices stay in view without sideways scrolling.
const HIDE = ' max-sm:hidden';
const td = 'px-4 py-3.5 align-top';

/** The price list: one table for the language models (per million tokens) and one for speech to text (per hour of audio) and one for
 * text to speech, which has no price yet. */
export default function ModelTable({locale, models}: {locale: Locale; models: Model[]}) {
  const t = ui[locale].table;
  const text = models.filter(model => model.kind === 'text');
  const speech = models.filter(model => model.kind === 'speech');
  const voice = models.filter(model => model.kind === 'voice');
  const name = (model: Model) => <Link className={`font-extrabold no-underline hover:underline ${ink}`} href={`/${locale}/models/${model.id}`}>{model.name}<span className={`mt-1 block font-mono text-[.76rem] font-normal ${muted}`}>{model.id}</span></Link>;
  return <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full border-collapse text-[.94rem]">
        <caption className={`px-4 pb-1 pt-4 text-left text-[1.05rem] font-extrabold ${ink}`}>{t.textModels} <span className={`text-[.84rem] font-bold ${muted}`}>· USD {t.perMillion}</span></caption>
        <thead><tr className="border-b border-[#cfdbca] dark:border-[#344436]"><th scope="col" className={th}>{t.model}</th><th scope="col" className={`${th}${HIDE}`}>{t.context}</th><th scope="col" className={th}>{t.input}</th><th scope="col" className={`${th}${HIDE}`}>{t.cached}</th><th scope="col" className={th}>{t.output}</th></tr></thead>
        <tbody>{text.map(model => <tr key={model.id} className="border-b border-[#e6ecdf] last:border-0 dark:border-[#243024]">
          <th scope="row" className={`${td} text-left`}>{name(model)}</th>
          <td className={`${td} ${muted}${HIDE}`}>{tokens(locale, model.contextLength)}</td>
          {model.pricing ? <><td className={`${td} font-bold ${ink}`}>{perMillion(locale, model.pricing.input)}</td><td className={`${td} ${muted}${HIDE}`}>{perMillion(locale, model.pricing.cachedInput)}</td><td className={`${td} font-bold ${ink}`}>{perMillion(locale, model.pricing.output)}</td></> : <td colSpan={3} className={`${td} ${muted}`}>{t.noPrice}</td>}
        </tr>)}</tbody>
      </table>
    </div>
    {speech.length > 0 && <div className={`${card} overflow-x-auto`}>
      <table className="w-full border-collapse text-[.94rem]">
        <caption className={`px-4 pb-1 pt-4 text-left text-[1.05rem] font-extrabold ${ink}`}>{t.speechModels} <span className={`text-[.84rem] font-bold ${muted}`}>· USD {t.perHour}</span></caption>
        <thead><tr className="border-b border-[#cfdbca] dark:border-[#344436]"><th scope="col" className={th}>{t.model}</th><th scope="col" className={th}>{t.audio}</th></tr></thead>
        <tbody>{speech.map(model => <tr key={model.id} className="border-b border-[#e6ecdf] last:border-0 dark:border-[#243024]">
          <th scope="row" className={`${td} text-left`}>{name(model)}</th>
          <td className={`${td} font-bold ${ink}`}>{model.audioPerMillionSeconds ? perHour(locale, model.audioPerMillionSeconds) : t.noPrice}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {voice.length > 0 && <div className={`${card} overflow-x-auto`}>
      <table className="w-full border-collapse text-[.94rem]">
        <caption className={`px-4 pb-1 pt-4 text-left text-[1.05rem] font-extrabold ${ink}`}>{t.voiceModels}</caption>
        <thead><tr className="border-b border-[#cfdbca] dark:border-[#344436]"><th scope="col" className={th}>{t.model}</th><th scope="col" className={th}>{t.price}</th></tr></thead>
        <tbody>{voice.map(model => <tr key={model.id} className="border-b border-[#e6ecdf] last:border-0 dark:border-[#243024]">
          <th scope="row" className={`${td} text-left`}>{name(model)}</th>
          <td className={`${td} ${muted}`}>{t.noPrice}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    <p className={`m-0 text-[.84rem] ${muted}`}>{ui[locale].updated}</p>
  </div>;
}
