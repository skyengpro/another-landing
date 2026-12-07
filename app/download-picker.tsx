'use client';

import {useEffect, useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {downloads, type Download, type Platform} from './downloads';

type DesktopPlatform = Extract<Platform, 'windows' | 'mac' | 'linux'>;
type Release = {platform: DesktopPlatform; status: 'available' | 'unavailable' | 'error'; version?: string; downloadUrl?: string; versions: string[]};
type ReleaseResponse = {releases?: Release[]};
type DisplayDownload = Download & {release?: Release};
function platform(): Platform | undefined { const agent = navigator.userAgent.toLowerCase(); if (agent.includes('android')) return 'android'; if (/iphone|ipad/.test(agent)) return 'ios'; if (agent.includes('win')) return 'windows'; if (agent.includes('mac')) return 'mac'; if (agent.includes('linux')) return 'linux'; }

function DownloadCard({download, recommended, labels, loading}: {download: DisplayDownload; recommended: boolean; loading: boolean; labels: {checking: string; comingSoon: string; unavailable: string; yourDevice: string; versions: string}}) {
  const release = download.release; const href = release?.status === 'available' ? release.downloadUrl : download.href;
  const detail = release?.version ? `${download.detail} · ${labels.versions} ${release.version}` : download.detail;
  const availability = loading && download.group === 'desktop' ? labels.checking : release?.status === 'error' ? labels.unavailable : labels.comingSoon;
  const classes = `dl-card${recommended ? ' rec' : ''}`;
  const arrow = <span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M8 2v11M3.5 8.5L8 13l4.5-4.5"/></svg></span>;
  const content = <span className="body"><span className="name">{download.name}{recommended && <em className="mono tagme">{labels.yourDevice}</em>}</span><small>{detail}</small></span>;
  return <div>{href ? <a className={classes} href={href} aria-label={`${download.name}: ${detail}`}>{content}{arrow}</a> : <div className={classes} aria-disabled="true"><span className="body"><span className="name">{download.name}{recommended && <em className="mono tagme">{labels.yourDevice}</em>}</span><small>{detail}</small><strong className="mono state">{availability}</strong></span></div>}{release && release.versions.length > 1 && <details className="dl-more"><summary>{labels.versions}</summary><span>{release.versions.join(' · ')}</span></details>}</div>;
}

export default function DownloadPicker({locale, labels}: {locale: 'en' | 'fr'; labels: {mobile: string; desktop: string; note: string}}) {
  const [match, setMatch] = useState<Platform>();
  const {data, isPending, isError} = useQuery({queryKey: ['desktop-releases'], queryFn: async (): Promise<ReleaseResponse> => { const response = await fetch('/api/releases'); if (!response.ok) throw new Error('Release lookup failed'); return response.json() as Promise<ReleaseResponse>; }});
  const releases = Object.fromEntries((data?.releases ?? []).map(release => [release.platform, release])) as Record<DesktopPlatform, Release>;
  useEffect(() => { setMatch(platform()); }, []);
  const local = locale === 'fr' ? {checking: 'Recherche de la dernière version…', comingSoon: 'Bientôt disponible', unavailable: 'Temporairement indisponible', yourDevice: 'Votre appareil', versions: 'Versions récentes'} : {checking: 'Checking latest release…', comingSoon: 'Coming soon', unavailable: 'Temporarily unavailable', yourDevice: 'Your device', versions: 'Recent versions'};
  const display = downloads.map(download => ({...download, release: download.group === 'desktop' ? (isError ? {platform: download.platform as DesktopPlatform, status: 'error' as const, versions: []} : releases[download.platform as DesktopPlatform]) : undefined}));
  return <div className="g dl">{(['mobile', 'desktop'] as const).map(group => <div className={`dl-group ${group === 'mobile' ? 'mob' : 'desk'}`} key={group}><h3 className="mono">{labels[group]}</h3>{display.filter(download => download.group === group).map(download => <DownloadCard key={download.platform} download={download} recommended={match === download.platform} labels={local} loading={isPending}/>)}</div>)}<p className="dl-note" role="status">{labels.note}</p></div>;
}
