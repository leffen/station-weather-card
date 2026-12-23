# Station weather card

A weather dashboard for Home Assistant in one card. It puts your own weather station next to the
forecast from any weather integration, and draws the last 24 hours and up to a year of history from
the recorder.

![The card in light mode, English](docs/screenshot-light.png)

It is one JavaScript file with no dependencies and no build step. Every part is optional: give it a
weather entity and nothing else and you get the forecast; add station sensors and the tiles and charts
for them appear.

- Current conditions, with feels-like, today's low and high, wind on the Beaufort scale and the
  direction it comes from
- Tiles for wind (with a compass, the current gust on the Beaufort scale and today's strongest gust),
  humidity and dew point, pressure with its 3-hour trend, rain today and this month, UV and light
- Hourly forecast for the next 24 hours and daily forecast for 8 days, with a temperature range bar
- Charts for the last 24 hours (temperature, wind, pressure) with a hover tooltip
- History for 7 days, 30 days or a year (temperature range, wind and gusts, rain per day or week)
- English and Norwegian, picked from your Home Assistant language; numbers and dates follow your locale
- Units come from your sensors (m/s, km/h, mph or knots; °C or °F; hPa, mbar or inHg)

![The card in dark mode, Norwegian](docs/screenshot-dark-nb.png)

## Install

### HACS

Add this repository as a custom repository in HACS (category: Dashboard), install it, and reload the
browser.

### Manually

1. Copy `station-weather-card.js` to `/config/www/` on your Home Assistant.
2. Go to **Settings → Dashboards → ⋮ → Resources** and add `/local/station-weather-card.js` as a
   **JavaScript module**.
3. Reload the browser.

## Configure

The card is designed to fill a dashboard view on its own. A panel view or a sections view with a
full-width card works best.

```yaml
type: custom:station-weather-card
weather: weather.home
title: Home
entities:
  temperature: sensor.station_temperature
  feels_like: sensor.station_feels_like
  dew_point: sensor.station_dew_point
  humidity: sensor.station_humidity
  pressure: sensor.station_pressure
  wind_speed: sensor.station_wind_speed
  wind_gust: sensor.station_wind_gust
  wind_bearing: sensor.station_wind_bearing
  rain_today: sensor.station_rain_today
  rain_month: sensor.station_rain_month
  raining: binary_sensor.station_raining
  uv_index: sensor.station_uv_index
  illuminance: sensor.station_illuminance
```

| Option | Default | What it does |
|---|---|---|
| `weather` | none | A weather entity for the forecast. Any integration that supports forecasts works. |
| `entities` | `{}` | Your station's sensors, all optional. Leave one out and its tile or chart is hidden. |
| `title` | the weather entity's name | Text at the top left. Set it to `""` to show nothing. |
| `language` | your Home Assistant language | `en` or `nb`. Anything else falls back to English. |
| `sun` | `sun.sun` | Used for sunrise, sunset and day or night icons. Set to `false` to leave it out. |
| `history` | `true` | Set to `false` to hide both chart sections. |
| `footer` | none | A line of text at the bottom. |

You need either `weather` or `entities.temperature`. With only a weather entity, the temperature at the
top comes from the forecast provider.

### What the sensors need

- The 24-hour charts read the recorder's history, so the sensors must not be excluded from the
  recorder.
- The history section reads long-term statistics. Temperature, wind and gust sensors need
  `state_class: measurement`, and `rain_today` needs `state_class: total_increasing` (most weather
  station integrations set these). Rain per day is the daily increase of `rain_today`.
- `wind_bearing` is in degrees, 0 to 360, where the wind comes from. The card works out the compass
  point and the Beaufort force itself.

## Try it without Home Assistant

`demo/index.html` renders the card with made-up data:

```sh
npm install        # only fetches icons for the demo
npx serve .        # or any static file server
```

Open `/demo/`, and add `?lang=nb` or `?dark=1` to the address to try the other language and theme.

## Develop

```sh
npm test
```

The tests cover the helpers: unit conversion, Beaufort scale, compass points, number formatting,
config handling and the chart bucketing. The card itself is checked in the demo.

To add a language, copy the `en` block in `STRINGS` at the top of the file, translate it, and open a
pull request.

## Licence

MIT. Icons in the demo come from [Material Design Icons](https://pictogrammers.com/library/mdi/)
(Apache 2.0); in Home Assistant the card uses the icons that ship with it.
