<h1 align="center">PondStart</h1>

<p align="center">An animated ASCII pond for every new tab.</p>

<p align="center">
  <a href="docs/pondstart.mp4?raw=true"><b>25-second demo · MP4, 3.7 MB</b></a> &nbsp; · &nbsp;
  <a href="#install">Install</a> &nbsp; · &nbsp;
  <a href="extension/README.md">User guide</a> &nbsp; · &nbsp;
  <a href="#development">Development</a>
</p>

<a href="docs/pondstart.mp4?raw=true">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/lantern-garden.png">
    <img src="docs/pondstart.webp" width="100%" alt="PondStart in motion, from Lantern Garden at sunset to falling snow, spring blossoms and the moonlit Celestial Reef. Select to open the MP4.">
  </picture>
</a>

**Lantern Garden** pairs a crimson water dragon with koi, lilies and dragonflies. The sun stays low, fireflies drift over the water and a little fog softens the edges. Open the waves menu and choose **Presets → Lantern Garden → Apply preset** to try it.

## Install

PondStart is a Manifest V3 extension for Chromium browsers. The extension runs straight from the files in this repository.

1. Download the extension ZIP from the [latest release](https://github.com/06T/PondStart/releases/latest) and extract it into a folder you plan to keep. You can also clone this repository.
2. Open `chrome://extensions`, `brave://extensions` or `edge://extensions` in your browser. Enable **Developer mode**.
3. Choose **Load unpacked** and select the [extension](extension) folder containing `manifest.json`. If you downloaded the extension-only ZIP, select its extracted folder.
4. Open a new tab. The **waves** button opens Pond life. The **sliders** button opens Customize.

**Just looking?** [Build the standalone preview](#development) from the source and open `PondStart-Preview.html`. The preview keeps its own settings.

**Updating?** Export a backup in **Customize → Backup** first. Replace the extension files in the same folder, then click **Reload** on its extension card. If you moved the folder, restore your backup. A personal pond named Lantern Garden keeps its settings and shuffle selection under a new name such as *Lantern Garden (custom)*.

## Choose a pond

| Sakura Spring · Paper | Celestial Reef · Midnight |
| --- | --- |
| [![Pink koi and butterflies in the Paper theme with drifting blossoms](docs/sakura-spring.png)](docs/sakura-spring.png) | [![Manta rays, octopuses and jellyfish in blue moonlight](docs/celestial-reef.png)](docs/celestial-reef.png) |
| Midday light, blossoms and a passing shower. | Moonlight, fireflies and a trace of snow. |

The [preset gallery](docs/weather-presets.png) has **13 built-in ponds**. Seven include their own weather. The six classics keep the weather you already have. Try any card in the live preview and press **Escape** to go back without applying it.

### Let the next tab choose

Open **Pond life → Presets → Choose presets**. Check your favorites, enable **Smart shuffle** and choose **Save selection**. With regular shuffle, every selected pond has the same chance. Smart shuffle uses your device clock, the calendar and, if enabled, local weather.

| Try this combination | When it can appear | Weight |
| --- | --- | ---: |
| Dragon & Koi | Any time, any conditions | 1× |
| Lantern Garden | 5 PM to 11 PM | 4× |
| Midnight Rain | 8 PM to 5 AM during rain | 5× |

At 9 PM on a rainy night, all three qualify. With just these ponds selected, Midnight Rain has a 50% chance, Lantern Garden has 40% and Dragon & Koi has 10%. If no selected pond qualifies, you get your manual pond.

[View the shuffle picker](docs/smart-shuffle.png) · [See all 13 rules](extension/README.md#built-in-lighting-seasons-and-smart-rules)

## Make it yours

<p align="center">
  <a href="docs/wildlife.png"><img src="docs/wildlife.png" width="60%" alt="Pond life panel showing nine palettes and ten species with ASCII previews"></a>
  &nbsp;
  <a href="docs/environment.png"><img src="docs/environment.png" width="37%" alt="Day cycle controls with fixed sunset lighting, reflections and nighttime activity"></a>
</p>

- **Wildlife** · Pick any of ten species to adjust its count, size, speed and colors. Give a [water dragon](docs/dragon.png) its own palette or let it follow the pond.
- **Light and seasons** · Follow the clock, use sunrise and sunset at your chosen town, or hold one time of day. Mix [blossoms, fireflies, leaves and snow](docs/seasons.png) and set their drift speed.
- **Weather** · Select a town from the search results to see the temperature. Mirror local conditions or mix rain, snow, wind, clouds, light and fog by hand. Manual weather works offline.
- **Your start page** · Search the web, look up anime and languages, or search by image. Add quick links, keep local notes and turn a personal logo into colored ASCII. Press `?` on the page to see keyboard shortcuts.

### Save and share

Save up to **48 personal ponds** with **Pond life → + Save**. Choose **Presets → Share current pond** to export one scene. You control whether the file includes the day cycle, seasons, weather and shuffle rule.

Try importing [Lantern Garden.pond.json](examples/lantern-garden.pond.json) with **Presets → Import pond**. It creates an editable copy and leaves the built-in version intact.

## Privacy

A shared `.pond.json` file leaves out your town, notes, logo, shortcuts and search preferences. **Keep full settings backups private.** They include personal data.

Settings stay on your device. Weather is optional. A location lookup sends the search term to Open-Meteo. Live weather sends the selected coordinates for conditions and daylight times. Searches and image submissions go to the provider you choose. PondStart has no account, analytics or background worker.

[Privacy and backups](PRIVACY.md) · [Security](SECURITY.md) · [Provider icons and weather credits](THIRD_PARTY.md)

## Development

Use Node.js 24 or later with npm. No package installation is required. See [Contributing](CONTRIBUTING.md) for the browser checks.

```sh
npm test
npm run build
```

The build embeds the scripts, styles and assets from [extension](extension) into `PondStart-Preview.html`. Reload the unpacked extension after changing its source. Screenshots and the [silent MP4 walkthrough](docs/pondstart.mp4) live in [docs](docs) and stay out of the extension package.

## License

PondStart’s original code and artwork are available under the [MIT License](LICENSE). The [third-party notices](THIRD_PARTY.md) cover weather data, service terms and provider icons.

## Inspiration

[Koi New Tab](https://github.com/aliplfrh/koi-newtab) by [aliplfrh](https://github.com/aliplfrh) inspired the idea of an ASCII pond on a new tab. PondStart is independently developed and has no affiliation with Koi New Tab or its author.
