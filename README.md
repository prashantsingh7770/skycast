# Skycast Weather Website

A responsive vanilla HTML/CSS/JavaScript weather dashboard powered by Open-Meteo, with an interactive Leaflet and OpenStreetMap map.

## Features
- Current weather, feels-like temperature, today's high/low
- 24-hour forecast and 7-day forecast
- Humidity, wind, UV, visibility, pressure, sunrise/sunset
- Air quality (AQI, PM2.5, PM10, ozone)
- City search autocomplete via Open-Meteo Geocoding
- Celsius/Fahrenheit toggle and light/dark theme
- Interactive Leaflet + OpenStreetMap map centered on the selected city
- Popular cities, responsive layout, loading and error feedback

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Install dependencies and start a local server:
   - `npm install`
   - VS Code Live Server extension, or
   - `npm start` (or `python3 -m http.server 5500`)
4. Visit `http://localhost:5500`.

You can also open `index.html` directly, but a local server is more reliable.

## Free APIs used
- Forecast + current weather: https://open-meteo.com/en/docs
- Geocoding/autocomplete: https://open-meteo.com/en/docs/geocoding-api
- Air quality: https://open-meteo.com/en/docs/air-quality-api
- Map tiles: https://www.openstreetmap.org/copyright
- Map library: https://leafletjs.com/

Open-Meteo's public API is used without an API key for non-commercial use subject to its current terms and attribution requirements. Check the provider's current terms before deploying commercially.

## Customize
- Change the default city in `app.js` inside `state.place`.
- Change colors and spacing in `style.css` under `:root`.
- Add more popular cities in `loadPopular()` in `app.js`.
