import {resourcesUi} from '../../resources-i18n';
import type {Locale} from '../../site';
import {Lockup, LogoMark} from './brand';
import {designs, fileSize, formatSize} from './assets';

/** One block per design and surface: a preview on that surface, then each file with its format, dimensions, size and a download link. */
export function AssetsList({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].assets;
  return <div className="wide res-assets">
    {designs.map(({design, surface, files}) => <section key={`${design}-${surface}`} className="res-asset" aria-labelledby={`a-${design}-${surface}`}>
      <div className={`res-stage ${surface}`}>{design === 'mark' ? <LogoMark className="pv-mark"/> : <Lockup/>}</div>
      <div>
        <h3 id={`a-${design}-${surface}`}>{t[design]}, {surface === 'light' ? t.onLight : t.onDark}</h3>
        <div className="tablewrap"><table>
          <thead><tr><th scope="col">{t.format}</th><th scope="col">{t.dimensions}</th><th scope="col">{t.size}</th><th scope="col">{t.download}</th></tr></thead>
          <tbody>{files.map(f => <tr key={f.file}>
            <td>{f.format}</td>
            <td className="num">{f.format === 'SVG' ? t.vector : `${f.width} × ${f.height} px`}</td>
            <td className="num">{formatSize(fileSize(f.file))}</td>
            <td><a href={`/brand/${f.file}`} download><code>{f.file}</code></a></td>
          </tr>)}</tbody>
        </table></div>
      </div>
    </section>)}
    <p className="mono muted">{t.note}</p>
  </div>;
}
