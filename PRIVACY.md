# Privacy in PondStart

PondStart has no account system, analytics or background worker. The extension saves preferences, notes, links, presets, personal artwork and the selected location in this browser profile. The standalone preview uses separate browser storage. These local copies and downloaded backups can be read by anyone with access to them.

## When data leaves the browser

| Action | What happens |
| --- | --- |
| Open a tab with weather off | The artwork, manual weather and search controls run locally. |
| Choose **Find** in Weather | [Open-Meteo](https://open-meteo.com/en/terms) receives the town or postal code. Selecting a result enables live weather. |
| Enable live weather | PondStart sends the chosen coordinates to Open-Meteo for conditions and daylight. While the page is open it normally refreshes every 15 minutes. It caches the latest reading locally. |
| Submit a search | The selected provider, shortcut destination or browser search engine receives the query. A typed address opens that website directly. Quick links also open their destinations directly. |
| Search by image | SauceNAO and IQDB accept a submitted URL or the original file. Google Lens accepts a URL. Lens and ASCII2D open their own upload pages for files. ASCII2D can copy an image URL to the clipboard for pasting. |

Websites you visit receive normal request information such as your IP address and have their own privacy policies. Previewing a file and choosing a personal logo happen locally. Original images may include camera or location metadata.

## What you can remove or share

- **Customize → Weather** lets you turn off updates or remove the saved place. Removing it clears the cached reading.
- **Customize → Backup** exports unencrypted JSON. Keep the file private. It can include notes, greeting, links, provider URLs, presets, coordinates and a personal logo with metadata. Restore only trusted files and check the listed destinations before confirming.
- **Presets → Share current pond** creates a separate `.pond.json` file. It contains the pond name and selected scene settings. Check the name before sharing. Notes, location, personal logo, links and provider settings stay out of this file.
- Remove personal content in the relevant editor. Removing the extension clears its local settings. Delete downloaded backups separately and clear the preview’s site data if you used the standalone file.

The extension uses `storage` for local preferences and `search` for the optional browser default provider. It requests no host permissions.
