import type {Meta} from '../../mdx-meta';
import type {ResourceSlug} from '../../sections';
import type {Locale} from '../../site';
import AssetsEn, {meta as assetsEn} from '@/content/resources/assets.en.mdx';
import AssetsFr, {meta as assetsFr} from '@/content/resources/assets.fr.mdx';
import BrandingEn, {meta as brandingEn} from '@/content/resources/branding.en.mdx';
import BrandingFr, {meta as brandingFr} from '@/content/resources/branding.fr.mdx';
import PrivacyEn, {meta as privacyEn} from '@/content/resources/privacy.en.mdx';
import PrivacyFr, {meta as privacyFr} from '@/content/resources/privacy.fr.mdx';
import SecurityEn, {meta as securityEn} from '@/content/resources/security.en.mdx';
import SecurityFr, {meta as securityFr} from '@/content/resources/security.fr.mdx';
import DeleteAccountEn, {meta as deleteAccountEn} from '@/content/resources/delete-account.en.mdx';
import DeleteAccountFr, {meta as deleteAccountFr} from '@/content/resources/delete-account.fr.mdx';

// One entry per slug of `resourceSlugs` (app/sections.ts), in each language. The type makes a slug with no content fail to compile.
export type Entry = {Body: typeof AssetsEn; meta: Meta};
export const entries: Record<ResourceSlug, Record<Locale, Entry>> = {
  branding: {en: {Body: BrandingEn, meta: brandingEn}, fr: {Body: BrandingFr, meta: brandingFr}},
  assets: {en: {Body: AssetsEn, meta: assetsEn}, fr: {Body: AssetsFr, meta: assetsFr}},
  privacy: {en: {Body: PrivacyEn, meta: privacyEn}, fr: {Body: PrivacyFr, meta: privacyFr}},
  security: {en: {Body: SecurityEn, meta: securityEn}, fr: {Body: SecurityFr, meta: securityFr}},
  'delete-account': {en: {Body: DeleteAccountEn, meta: deleteAccountEn}, fr: {Body: DeleteAccountFr, meta: deleteAccountFr}},
};
