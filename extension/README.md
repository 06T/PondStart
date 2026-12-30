# PondStart user guide

PondStart 2.1 combines an animated ASCII pond with search, notes, shortcuts and optional live weather.

## Customize

Use the sliders button at the bottom right. Choose a tab with the mouse or use Left, Right, Home and End while a tab has focus. Changes save on this device. **Done** closes the panel.

| Tab | Controls |
| --- | --- |
| Home | Page theme, accent color, greeting, name and clock |
| Logo | PondStart or a personal image, with color, monochrome and ASCII styles |
| Pond | Visibility, animation, colors, wildlife, environment, saved presets, sharing and shuffling |
| Weather | Local conditions, temperature units, manual effects and intensity |
| Search | Open results in a new tab and manage custom search providers |
| Backup | Export or restore a local settings file |

## Pond environment

Choose **Pond life → Environment** from the waves menu, or use **Customize → Pond → Environment**. Changes preview on the pond. **Apply** keeps the mix, **Save preset** opens the name editor, and **Reset tab** restores just the open group. Escape dismisses the preview. All four switches start off.

### Day cycle

Turn on **Living day cycle**. Device clock uses 6 am and 6 pm as dawn and sunset. Sunrise & sunset uses a fresh observation from the selected weather town. When those times are unavailable, the pond follows the device clock. Fixed time holds dawn, midday, sunset or night. Set strength to 1–100% and toggle water reflections or slower nighttime activity independently. These settings leave each animal's saved speed intact.

### Seasons

Select **From calendar** and your hemisphere, a specific season, or **Custom mix**. Calendar seasons change in March, June, September and December. The southern setting shifts them by six months. Spring adds blossoms, summer brings fireflies, autumn adds falling leaves and winter brings snow. Custom mix lets you enable any combination. Each amount runs from 1% to 200%. Drift speed runs from 0% to 200%. At zero the seasonal layer holds still. Snowflakes and weather snow are independent.

### Smart shuffle

All 13 built-in ponds come with editable rules. Open **Pond life → Presets → Choose presets**, turn on **Smart shuffle**, check the ponds you want and choose **Save selection**. This also switches on **Shuffle on new tabs**. With Smart shuffle off, every selected pond has the same chance regardless of its rule.

The picker shows the hours, conditions and weight for each pond. Choose **Rules** to edit them. For a built-in pond, **Restore preset rule → Done → Save selection** brings back its original settings. Closing the picker without saving discards pending edits. For your own pond, you can also set a rule under **Environment → Shuffle** before saving it.

- Rules use the device clock. The start minute is included and the end minute is excluded. A window of 21:00 to 04:00 crosses midnight. Equal times allow the full day.
- Built-ins use your selected hemisphere for the calendar. Personal ponds keep the hemisphere you saved with them. The weather filter uses fresh conditions at the selected town, independently of visual effects. If weather is disabled or unavailable, weather-specific ponds wait for a fresh reading.
- All active filters must match. A pond with no active rule gets a weight of 1×. A 3× pond has three times the chance of a 1× pond. Unequal weights allow repeats. Equal weights avoid the previous draw when another pond is eligible.
- If no selected pond matches, the saved manual pond appears. Opening a shared pond never switches on live weather or smart shuffle.

### Share a single pond

Choose **Presets → Share current pond** or select a card and choose **Share preview** for a one-time download. For a saved preset, open **••• → Sharing**, allow export, choose what to include, then **Download .pond.json**. Choose **Done → Save changes** to remember that preference. A new import starts with sharing off.

Pond name, wildlife and colors are always included. Day cycle, seasonal effects, visual weather and the rule are optional. Review the name before sharing. The file cannot include your location, current temperature, notes, shortcuts, providers, logo or other presets.

To receive a pond, choose **Presets → Import pond** and select a .pond.json file up to 32 KB. Review the name, settings and rule before confirming **Import copy**. An occupied name gains a number. The current view stays in place until you apply the new pond. If your shuffle selection is **Select all**, it also includes the new preset.

## Weather in your pond

1. Open **Customize → Weather**. Enter a city (add a state or country if needed) or a US ZIP code, then choose **Find**. Pick the correct match to enable weather.
2. Choose Fahrenheit or Celsius. Select the weather beside the clock to reopen the panel, check the reading time, refresh or switch places.
3. Open **Pond effects** to choose how the pond looks. **Show weather** controls the local reading and network updates. Turn this off to keep the place without making requests. **Remove** also forgets the place. Manual effects work either way.

The location search uses [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api) with data from [GeoNames](https://www.geonames.org/). Only choosing **Find** sends your search. Updates use the selected location's coordinates and [Open-Meteo current conditions](https://open-meteo.com/en/docs). Updates include sunrise and sunset. The temperature and weather are local model estimates. Data is attributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). PondStart uses the [free non-commercial service](https://open-meteo.com/en/terms).

No GPS permission or API key is needed. Visible tabs check for updates every 15 minutes and share a cached reading when local storage is available. If an update fails, a recent reading is marked as last known. Live effects pause until a fresh reading is available. The rest of the page still works offline. A backup includes the selected place and preference, never the temporary forecast. Restoring an older backup without weather settings preserves your existing choice.

### Choose a weather mix

Open **Pond life → Weather** from the waves button or **Customize → Weather → Pond effects**. Changes appear immediately. The top bar always shows real local conditions when the weather display is enabled and focus mode is off.

- **Off** leaves the pond clear. Your last mix is remembered.
- **Live** follows your selected town when a fresh reading is available. Use the intensity slider from 1% to 200%. The default is 100%.
- **Manual** runs offline. Combine rain, snow, fog, clouds, wind and reflections. The rain menu offers Drizzle, Rain and Storm. The reflections menu offers Sunlight and Moonlight. Each layer has a switch and a 0–200% slider. Zero turns it off. Switching it back on restores the last nonzero amount.
- **Clear all** disables all layers. **Reset mix** restores rain at 100% with the other layers off. The pond playback control also pauses the weather.

For a moonlit shower, apply **Midnight Rain**. Open **Weather** to adjust the rainfall, fog, wind or moonlight. Choose **+ Save pond preset** and leave **Include pond weather** on to keep the entire scene.

## Using the pond

Open the **waves** control beside the play/pause button at the bottom right, or choose **Customize → Pond → Colors & wildlife**. The pond stays visible around the controls as you try each option, even while paused.

- **Crimson** uses crimson, white and black koi with silver edges. The other palettes are Classic, Glacier, Sakura, Jade, Moonlight, Ember, Violet and Aurora. Pond colors are independent of the page theme and accent.
- Under **Wildlife**, use the switch to show or hide a type. Select its name or arrow to open the live editor, even when it is hidden. Koi, turtles, dragonflies and water lilies start visible. Jellyfish and the five new animals start hidden.
- Set **Amount** from 0 to 10 per type. Zero hides that type. Turning its switch back on restores the previous amount.
- Set **Size** from 50% to 200% and **Speed** from 0× to 3×. Zero speed holds just that type still. The global pause button still stops the whole pond.
- Under **Colors**, follow the pond palette, choose a separate preset or edit three colors with swatches or six-digit hex values. Press Enter or leave a hex field to apply it. Changing the pond palette only affects types set to **Follow pond**.
- Use the reset button in a type's editor to restore just that type. From the overview, **Reset pond style** restores the Crimson palette and all wildlife defaults. Your notes, shortcuts, motion preference and other settings stay intact.

## Pond presets

Open **Pond life** with the waves icon, then choose **Presets**. Select a card to preview the full scene behind the panel. The illustrations show a few of the animals. The preview uses the actual counts, sizes and speeds. Choose **Apply preset** to keep it. **Cancel preview**, the back arrow or Escape returns to your current pond without changing it.

### Weather presets

Each includes a complete offline weather mix. Applying one leaves the temperature display and saved location alone. To return to local conditions, open **Pond life → Weather → Live**.

| Preset | Wildlife | Effects |
| --- | --- | --- |
| Lantern Garden | One crimson water dragon, three koi, two dragonflies and three lilies | Fog 17% |
| Midnight Rain | One crimson dragon, three koi and four lilies | Rain 130%, fog 45%, wind 72%, moonlight 100% |
| Frozen Sanctuary | Three Glacier koi and two manta rays | Snow 155%, wind 40%, moonlight 120% |
| Sakura Spring | Three pink koi, three butterflies and two dragonflies | Drizzle 35%, sunlight 115%, wind 20% |
| Silent Marsh | Two turtles, six lilies and two dragonflies | Fog 135%, clouds 65%, wind 15% |
| Crimson Tempest | Two crimson dragons | Storm 175%, wind 135%, clouds 90% |
| Celestial Reef | Four jellyfish, two manta rays and two octopuses | Moonlight 180%, fog 25%, snow 20% |

### Classic presets

These six keep the current weather. Both sets are available alongside your own ponds in **Choose presets**.

| Preset | Wildlife |
| --- | --- |
| Dragon & Koi | One crimson water dragon at 0.65× speed with three koi, two dragonflies and three lilies |
| Moonlit Reef | Two Glacier manta rays, three Moonlight jellyfish and one octopus |
| Sakura Garden | Two koi, one axolotl, two butterflies and four lilies in Sakura |
| Jade Lagoon | Two slow turtles, two dragonflies and four lilies in Jade |
| Golden Hour | Six smaller Classic koi, two lilies and a butterfly |
| After Dark | A Glacier manta ray, Sakura octopus, Crimson axolotl, Classic butterfly and Jade dragon |

### Built-in lighting, seasons and smart rules

The first two columns after the name describe what you see. The last three control when Smart shuffle can pick the pond and its relative chance. You can always apply any pond by hand. For example, Lantern Garden shows blossoms and fireflies even in winter.

| Pond | Lighting | Seasonal effects | Local hours | Required conditions | Weight |
| --- | --- | --- | --- | --- | ---: |
| Lantern Garden | Sunset | Blossoms and fireflies | 17:00–23:00 | Any | 4× |
| Midnight Rain | Night | Fireflies | 20:00–05:00 | Rain | 5× |
| Frozen Sanctuary | Night | Snowflakes | All day | Snow in winter | 8× |
| Sakura Spring | Midday | Blossoms | 06:00–18:00 | Spring | 4× |
| Silent Marsh | Dawn | Autumn leaves | 05:00–09:00 | Fog | 6× |
| Crimson Tempest | Night | Autumn leaves | All day | Storm | 10× |
| Celestial Reef | Night | Fireflies | 22:00–06:00 | Clear | 5× |
| Dragon & Koi | Solar cycle | Calendar season | All day | Any | 1× |
| Moonlit Reef | Night | Fireflies | 19:00–06:00 | Any | 3× |
| Sakura Garden | Midday | Blossoms | 07:00–17:00 | Spring | 3× |
| Jade Lagoon | Solar cycle | Fireflies | 06:00–18:00 | Any | 2× |
| Golden Hour | Sunset | Autumn leaves | 16:00–20:00 | Any | 4× |
| After Dark | Night | Blossoms and fireflies | 20:00–05:00 | Any | 3× |

Keep **Dragon & Koi** selected for an option that always qualifies. The solar cycle uses the device clock when local sunrise and sunset are unavailable.

### Save your own

1. Adjust any wildlife or start by applying a built-in preset.
2. From the Pond life overview choose **+ Save**, enter a unique name and choose **Save preset**. You can also use **+ Save current** in the preset gallery.
3. Find saved ponds under **Presets → My presets**. To rename, replace or delete one, use the three dots on its card. To update its settings, first adjust your pond, then check **Replace settings with my current pond** in that preset's editor.

New custom ponds store the day cycle, season mix, smart rule and sharing preferences. In the preset editor, **Environment & rules** and **Sharing** let you adjust a saved pond without changing your current view. **Done** returns to the preset editor, where **Save changes** confirms the edit.

**Include pond weather** is on for new presets. It captures the mode, live intensity, manual mix and disabled layers. It leaves your location, units, temperature and network preferences separate. A live preset follows your current town. Manual presets keep their chosen effects when offline. Switching between presets, previewing and shuffling all use the saved weather. Classic ponds, older presets and presets saved with this option off leave the current weather in place.

To add weather to an older preset, set your mix, open the preset’s three-dot menu and turn on **Include pond weather**. To update an existing mix along with the current wildlife, choose **Replace settings with my current pond** and check the summary before saving.

Save up to 48 named presets of 40 characters each. Each stores the pond palette plus visibility, last nonzero amount, size, speed, palette choice and custom colors for all ten types, including hidden ones. Changes to your pond leave the saved copies intact. **Reset pond style** keeps your presets. The global pond switch, motion preference, page appearance, search, notes and links stay independent.

### Shuffle on new tabs

1. Open the waves menu, then **Presets**. Turn on **Shuffle on new tabs**.
2. Open **Choose presets** to include built-in and personal ponds in any combination. Use **Clear** to start a smaller selection. Choose at least one, then **Save selection**.
3. Open a new tab. The offline preview also makes a new pick when opened or refreshed.

Shuffle starts off. **Select all** includes future presets as you save them. A smaller selection stays limited to its chosen presets. Renaming a pond keeps it selected. Deleting the last selected preset turns shuffle off. With equal weights and multiple choices, the page remembers the last draw locally to avoid immediate repeats when local storage is available.

Each tab keeps its own draw. A random pick leaves your manual pond and saved presets intact. Use **+ Save** to capture the scene in that tab. Editing its wildlife or weather, or applying a preset, saves that pond as the new manual setup. Turning off shuffle uses the manual pond for future tabs.

## ASCII logo

Choose **Customize → Logo → ASCII art**. New installations use the PondStart koi and lettering. Upload your own image or use **Reset** to return to PondStart. Pick Crimson, the current pond, your page accent, a named palette or Custom. **Follow pond** tracks shuffled ponds. Shaded uses the light and dark detail in your artwork. Solid uses one color. Left to right, Top to bottom and Center out use three gradient stops.

Use a swatch or type a six-digit hex color, then press Enter. Editing a color automatically selects Custom. Switching to another palette preserves your custom colors. Use Original or Monochrome to display the image directly.

The PondStart wordmark is built from text characters. The renderer samples your personal logo locally. Transparent backgrounds work best. A glint moves across the lettering on the pond's animation clock. It stops with the pond and respects the existing motion settings.

## Additional wildlife

| Animal | Motion | Colors |
| --- | --- | --- |
| Manta ray | Glides with rolling wing tips and a trailing tail | Wings, spots, back |
| Octopus | Pulses its mantle and curls eight arms | Mantle, suckers, arms |
| Axolotl | Paddles and waves its tail and feathery gills | Gills, skin, tail fin |
| Butterfly | Flutters patterned swallowtail wings | Wings, spots, veins |
| Water dragon | Swims in a wave with a flowing mane and whiskers | Scales, whiskers, mane |

For a mixed-color scene, try Glacier on the manta ray, Sakura on the octopus, Classic on the butterfly and Jade on the dragon. Keep the axolotl on Crimson. Each can also follow the pond palette. High counts and very large sizes can overlap and slow animation.

## Start page controls

- Click empty water to make ripples. The bottom-right pause button remembers your choice.
- Open the sliders at bottom right to change the greeting name, hide the greeting, hide the pond or return animation to **Follow device**. By default, the pond stays still on devices that request reduced motion. Background tabs stop drawing.
- Select **Web**, **Anime & language** or **Reverse image**. Change providers at the right end of the search field. Each mode remembers its provider.
- Open **Notes** at top left. A small dot means the scratchpad contains text. Use the three dots beside your shortcuts to add, edit or reorder links. Click a link's name in that dialog to edit or delete it.
- The bottom-right controls include focus mode, keyboard shortcuts, customization, pond life and playback. Focus mode hides the weather, clock, notes button and quick links until you turn it off.

## Install

1. Extract the ZIP into a permanent folder. Keep that folder after installation.
2. Open your browser's Extensions page (`chrome://extensions`, `brave://extensions`, or `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `extension` folder containing `manifest.json`.
5. Open a new tab. If prompted, choose to keep the PondStart new-tab page.

No server, Node installation, account, subscription, or build step is needed. To update, replace the files in the same folder and click Reload on the extension card. If an older preset shares a new weather preset’s name, the older one gains a “(custom)” suffix and keeps its shuffle selection. To remove it, use Remove on the Extensions page. Your browser's usual new-tab page returns. Uninstalling clears the extension's local settings, so export a backup first.

`PondStart-Preview.html` opens directly as a separate, self-contained offline preview. Preview data and installed-extension data are separate. Export/import a backup to move your settings between them. Browser default search is available only in the installed extension.

## Search

- Web: browser default, DuckDuckGo, Google, Bing, Startpage, Brave, Yahoo Japan, Wikipedia, YouTube.
- Anime and language: MyAnimeList, AniList, AniDB, Kitsu, Jisho, Weblio.
- Provider shortcuts: `!g`, `!d`, `!b`, `!sp`, `!br`, `!yj`, `!w`, `!yt`, `!mal`, `!al`, `!adb`, `!ki`, `!j`, `!we`, followed by a query.
- Type a website address such as `github.com` or `localhost:8188` to navigate directly.
- Customize lets you add up to 20 search providers. Use HTTPS with a fixed host. PondStart upgrades older remote HTTP templates to HTTPS. HTTP remains available for localhost, 127.0.0.1 and [::1]. Use a path or query containing `{query}`. Names generate a shortcut shown in the provider list and help dialog.

## Reverse image search

Paste a public image URL, or choose, drop, or paste an image. PondStart previews selected images locally. Direct uploads send the original file, including any saved camera or location metadata, when you choose **Search image**.

- SauceNAO and IQDB: image URL searches and direct file submissions via their native upload forms.
- Google Lens: image URL searches. Local files open the provider's upload page for manual selection.
- ASCII2D: opens its own search page. Image URLs are copied for pasting where clipboard write is available. Local files must be selected on that page.
- Local previews accept PNG, JPG, WebP and GIF files under 10 MB. Providers may enforce lower size limits, reject an image URL, require a CAPTCHA, or change their forms. Provider results and accounts remain on their own websites.

## Your space

Edit, reorder, add and delete up to 48 quick links. The scratchpad saves as you type. Choose charcoal, midnight or paper. Change the accent color, logo treatment, logo image, clock, time format, or whether results open in a new tab. Focus mode hides the extra panels. Settings save automatically.

Export creates an unencrypted JSON backup containing your notes, greeting, quick links, custom providers, pond preferences, saved presets, shuffle selection, weather coordinates and any uploaded logo with its metadata. Restore only trusted backups. Check the displayed search destinations before accepting. The temporary random draw stays out of backups. Importing a backup that includes presets replaces the saved collection. Older backups without a preset library keep your current collection. Backups without shuffle settings keep your current selection where those presets still exist. Import validates the backup and asks before replacing current data. Keep private notes and exported backups somewhere appropriate for their contents. Changing an extension's installation folder can change its ID and storage. Keep the folder stable.

## Keyboard

- `/`: focus page search.
- `Alt+1`, `Alt+2`, `Alt+3`: Web, Anime, Reverse image.
- `Alt+F`: toggle focus mode (your browser may reserve this combination).
- `?`: show help.
- `Esc`: close a dialog or unfocus a field.
- Left/right arrow keys: move between the search tabs when focused.

The browser focuses its address bar when opening a new tab. Click the page or press Tab before using page shortcuts. Browser-reserved shortcuts take priority.

## Permissions and privacy

The extension requests `storage` for local settings and `search` for the optional Browser default search provider. It has no host permissions, content scripts, background worker, analytics, remote fonts, or history/cookie access. With weather disabled there are no remote requests at startup. When enabled, weather updates go to Open-Meteo as described above. Search queries, image URLs, and submitted files go to the provider you explicitly select. Linked sites apply their own policies. Settings use local storage, not cloud sync.

New-tab overrides apply to ordinary tabs. Chromium does not allow extensions to replace incognito new-tab pages. This package does not change the address-bar search engine or the browser startup page.

## Local development

Run `npm test` from the project root to check the settings, wildlife, weather, environment, shuffle and pond files. Run `npm run build` to regenerate the standalone page. The extension runs directly from the extension folder.

## License and credits

The [MIT License](LICENSE) covers PondStart’s original code and artwork. [Provider icons](assets/icons/credits.json) use simplified SVG paths from the [SVG Logos collection](https://github.com/gilbarbara/logos/tree/d6960edc1b7309d392c76e40d3a320df7f9ff85c/logos) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Each brand owner retains its trademark rights.

[Open-Meteo](https://open-meteo.com/) supplies weather and daylight data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). PondStart rounds temperatures, converts units and interprets conditions and daylight for the pond. Location results use [GeoNames](https://www.geonames.org/) data. Check the [service terms](https://open-meteo.com/en/terms) before using the live service commercially.
