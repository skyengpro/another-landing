# Glossary

| Term | Meaning |
|---|---|
| Downloads service | another-releases, on `downloads.<domain>`: short links, the update feeds and the installers |
| Platform | One desktop platform in a short link: `windows`, `mac` or `linux` |
| Full version | A release the downloads service lists as a full one. The page lists up to five |
| Installer | The asset of type `Portable` that a visitor can install: `.exe`, `.msi`, `.zip`, `.pkg`, `.dmg` or `.AppImage` |
| Update package | A `.nupkg` file. Installed apps use it to update themselves; the page never links it |
| Locale | The page language, `en` or `fr` |
| LLM gateway | The service that Another's apps and developers call to reach language models. It has an OpenAI surface and an Anthropic surface |
| Model list | The gateway's public `GET /openai/v1/models`. It names each model the gateway serves, with its limits and prices. It needs no credential |
| Snapshot | A copy of the model list, committed as `content/models.snapshot.json`. The site uses it when the gateway does not answer |
| MDX | Markdown with JSX components. The long pages keep their prose in MDX files under `content/` |
| hreflang | A link tag that tells search engines which language version of a page exists. Each page lists its `en` and `fr` versions, and `x-default` (the English page) |
| Speech model | A model that turns audio into text or text into audio. The gateway lists it at zero price, so the site keeps its price per second in its own table |
