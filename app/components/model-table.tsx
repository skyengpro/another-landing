import Link from 'next/link';
import {ui} from '../i18n';
import {lowest, perHourPrice, perMillionCharsPrice, perMillionPrice, tokens, type Model} from '../models';
import {providerName} from '../providers';
import {modelNotes} from '../model-notes';
import type {Locale} from '../site';

const pad = (index: number) => String(index + 1).padStart(2, '0');

/** The XAF figure first and big, the USD figure after it and small. */
function Figure({label, price, unit, min, minLabel, className}: {className: string; label: string; price: {xaf: string; usd: string}; unit: string; min?: boolean; minLabel: string}) {
  return <div className={`${className} val-wrap${min ? ' min' : ''}`} role="cell">
    <span className="mono lab" aria-hidden="true">{label}</span>
    <div className="val num">{price.xaf}<span className="alt mono">{price.usd} USD</span><span className="u">XAF {unit}</span></div>
    {min && <span className="sr">, {minLabel}</span>}
  </div>;
}

/** The price list as a datasheet: one 12-column row per model with big tabular figures. The lowest price of each column carries the
 * 4px bar. Below 900px a row becomes a name and a 2-up block of figures. Language models are priced per million tokens, speech to
 * text per hour of audio, and text to speech per million characters. */
export default function ModelTable({locale, models}: {locale: Locale; models: Model[]}) {
  const t = ui[locale].table;
  const text = models.filter(model => model.kind === 'text');
  const speech = models.filter(model => model.kind === 'speech');
  const voice = models.filter(model => model.kind === 'voice');
  const low = lowest(text);
  const name = (model: Model, index: number, wide?: boolean) => <div className={wide ? 'c-name c-wide' : 'c-name'} role="rowheader">
    <span className="mono idx" aria-hidden="true">{pad(index)}</span>
    <h3><Link href={`/${locale}/models/${model.id}`}>{model.name}</Link></h3>
    <div className="mono nocase tag">{model.id}</div>
    {modelNotes[model.id] && <div className="mono prov">{t.provider}: {providerName(modelNotes[model.id][locale].provider, locale)}</div>}
  </div>;
  const isMin = (value: string, floor?: {toString(): string}) => floor !== undefined && Number(value) === Number(floor.toString());
  return <div>
    <div className="mt" role="table" aria-label={`${t.textModels}, XAF ${t.perMillion}`}>
      <div className="mt-title mono"><span>{t.textModels}</span><span>XAF {t.perMillion}</span></div>
      <div className="g mrow head mono" role="row">
        <span className="c-name" role="columnheader">{t.model}</span>
        <span className="c-ctx" role="columnheader">{t.context}</span>
        <span className="c-in" role="columnheader">{t.input}</span>
        <span className="c-cache" role="columnheader">{t.cached}</span>
        <span className="c-out" role="columnheader">{t.output}</span>
      </div>
      {text.map((model, index) => <div key={model.id} className="g mrow" role="row">
        {name(model, index)}
        <div className="c-ctx val-wrap" role="cell"><span className="mono lab" aria-hidden="true">{t.context}</span><div className="val num">{tokens(locale, model.contextLength)}<span className="u">{t.tokensUnit}</span></div></div>
        {model.pricing ? <>
          <Figure className="c-in" label={t.input} price={perMillionPrice(locale, model.pricing.input)} unit={t.perMillionShort} min={isMin(model.pricing.input, low.input)} minLabel={t.lowestHint}/>
          <Figure className="c-cache" label={t.cached} price={perMillionPrice(locale, model.pricing.cachedInput)} unit={t.perMillionShort} min={isMin(model.pricing.cachedInput, low.cachedInput)} minLabel={t.lowestHint}/>
          <Figure className="c-out" label={t.output} price={perMillionPrice(locale, model.pricing.output)} unit={t.perMillionShort} min={isMin(model.pricing.output, low.output)} minLabel={t.lowestHint}/>
        </> : <div className="c-in val-wrap" role="cell"><div className="val txt">{t.noPrice}</div></div>}
      </div>)}
    </div>
    {low.input && <div className="g tfoot"><span className="legend mono"><i aria-hidden="true"/>{t.lowest}</span></div>}
    {speech.length > 0 && <div className="mt again" role="table" aria-label={`${t.speechModels}, XAF ${t.perHour}`}>
      <div className="mt-title mono"><span>{t.speechModels}</span><span>XAF {t.perHour}</span></div>
      {speech.map((model, index) => <div key={model.id} className="g mrow" role="row">
        {name(model, index, true)}
        {model.audioPerMillionSeconds
          ? <Figure className="c-one" label={t.audio} price={perHourPrice(locale, model.audioPerMillionSeconds)} unit={t.perHourShort} minLabel=""/>
          : <div className="c-one val-wrap" role="cell"><div className="val txt">{t.noPrice}</div></div>}
      </div>)}
    </div>}
    {voice.length > 0 && <div className="mt again" role="table" aria-label={`${t.voiceModels}, XAF ${t.perMillionChars}`}>
      <div className="mt-title mono"><span>{t.voiceModels}</span><span>XAF {t.perMillionChars}</span></div>
      {voice.map((model, index) => <div key={model.id} className="g mrow" role="row">
        {name(model, index, true)}
        {model.charactersPerMillion
          ? <Figure className="c-one" label={t.price} price={perMillionCharsPrice(locale, model.charactersPerMillion)} unit={t.perMillionCharsShort} minLabel=""/>
          : <div className="c-one val-wrap" role="cell"><div className="val txt">{t.noPrice}</div></div>}
      </div>)}
    </div>}
    <p className="mt-note">{ui[locale].updated}</p>
  </div>;
}
