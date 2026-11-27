import L from "leaflet";
import "leaflet/dist/leaflet.css";

const $ = (id) => document.getElementById(id);
const state = { unit: "C", place: { name: "Varanasi", country: "India", latitude: 25.3176, longitude: 82.9739 }, forecast: null, air: null, map: null, marker: null, mapTilesLoaded: false, mapTileErrors: 0, mapTileSuccesses: 0, mapTileTimer: null, layer: "temp", suggestions: [], timer: null };
const WEATHER = {
  0:["Clear sky","☀️","Clear skies and sunshine."],1:["Mainly clear","🌤️","Mostly sunny with a little cloud."],2:["Partly cloudy","⛅","A mix of sun and clouds."],3:["Overcast","☁️","Clouds are taking over the sky."],
  45:["Foggy","🌫️","Mist and reduced visibility."],48:["Rime fog","🌫️","Fog with icy deposits."],51:["Light drizzle","🌦️","A little drizzle in the air."],53:["Drizzle","🌦️","Steady, light drizzle."],55:["Heavy drizzle","🌧️","Persistent drizzle outside."],
  56:["Freezing drizzle","🌧️","Freezing drizzle; take care outdoors."],57:["Freezing drizzle","🌧️","Dense freezing drizzle."],61:["Light rain","🌦️","Light rain showers."],63:["Rain","🌧️","Rain is moving through."],65:["Heavy rain","🌧️","Heavy rain; take an umbrella."],
  66:["Freezing rain","🌧️","Freezing rain; surfaces may be slippery."],67:["Heavy freezing rain","🌧️","Hazardous freezing rain."],71:["Light snow","🌨️","Light snowfall."],73:["Snow","🌨️","Snow is falling."],75:["Heavy snow","❄️","Heavy snowfall."],77:["Snow grains","❄️","Small ice and snow grains."],
  80:["Rain showers","🌦️","Passing rain showers."],81:["Rain showers","🌧️","Frequent rain showers."],82:["Heavy showers","⛈️","Heavy showers in the area."],85:["Snow showers","🌨️","Passing snow showers."],86:["Heavy snow showers","❄️","Heavy snow showers."],95:["Thunderstorm","⛈️","Thunderstorms nearby."],96:["Thunderstorm + hail","⛈️","Thunderstorms with small hail."],99:["Thunderstorm + hail","⛈️","Strong thunderstorms with hail."]
};
const weatherInfo = code => WEATHER[code] || ["Variable conditions","🌤️","Weather conditions are changing."];
const toF = c => c * 9/5 + 32;
const temp = c => Math.round(state.unit === "C" ? c : toF(c));
const unit = () => state.unit === "C" ? "°C" : "°F";
const fmtTime = value => new Date(value).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
const dayName = (value, opts={weekday:"short"}) => new Date(value+"T12:00:00").toLocaleDateString([],opts);
const compass = d => ["N","NE","E","SE","S","SW","W","NW"][Math.round(d/45)%8];
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2600)}
function setText(id,value){$(id).textContent=value}
function renderHero(){
 const c=state.forecast.current, d=state.forecast.daily, idx=0, info=weatherInfo(c.weather_code);
 setText("city-name",state.place.name);setText("country-name",`${state.place.admin1 ? state.place.admin1+" · " : ""}${state.place.country}`);
 setText("current-temp",temp(c.temperature_2m));document.querySelector(".unit-letter").textContent=state.unit;
 setText("condition",info[0]);setText("weather-summary",info[2]);document.querySelector(".hero").dataset.condition=c.weather_code>=95?"storm":([61,63,65,66,67,80,81,82,51,53,55].includes(c.weather_code)?"rain":([71,73,75,77,85,86].includes(c.weather_code)?"snow":(c.weather_code===0?"clear":"cloudy")));setText("feels-like",temp(c.apparent_temperature)+unit());
 setText("today-high",temp(d.temperature_2m_max[idx])+unit());setText("today-low",temp(d.temperature_2m_min[idx])+unit());
 setText("local-time",fmtTime(c.time));setText("daily-insight",c.precipitation>0?"Keep an umbrella handy — precipitation is expected.":"A good moment to step outside and enjoy the day.");
 setText("art-caption",info[0]);document.querySelector(".hero").dataset.weather=c.is_day?"day":"night";
}
function renderHourly(){
 const h=state.forecast.hourly, now=new Date(state.forecast.current.time).getTime();
 let start=h.time.findIndex(t=>new Date(t).getTime()>=now-60*60*1000);if(start<0)start=0;
 $("hourly-list").innerHTML=Array.from({length:24},(_,i)=>{let n=start+i;if(n>=h.time.length)return "";let info=weatherInfo(h.weather_code[n]);let current=i===0;
 return `<article class="hour-card ${current?"current":""}"><div class="hour-time">${current?"Now":fmtTime(h.time[n])}</div><div class="hour-icon">${info[1]}</div><div class="hour-temp">${temp(h.temperature_2m[n])}°</div><div class="hour-rain">💧 ${Math.round(h.precipitation_probability[n]||0)}%</div></article>`}).join("");
}
function renderDaily(){
 const d=state.forecast.daily, lows=d.temperature_2m_min, highs=d.temperature_2m_max, min=Math.min(...lows), max=Math.max(...highs);
 $("daily-list").innerHTML=d.time.map((date,i)=>{let info=weatherInfo(d.weather_code[i]);let left=((lows[i]-min)/(max-min||1))*100;let width=Math.max(12,((highs[i]-lows[i])/(max-min||1))*100);
 return `<div class="day-row"><div><div class="day-name">${i===0?"Today":dayName(date)}</div><div class="day-date">${dayName(date,{day:"numeric",month:"short"})}</div></div><div class="day-weather">${info[1]}</div><div class="day-desc">${info[0]}</div><div class="temp-range"><span>${temp(lows[i])}°</span><span class="range-track" style="background:linear-gradient(90deg,#b9d9f7,#f4ca84)"></span><span>${temp(highs[i])}°</span></div><div class="rain-chance">${Math.round(d.precipitation_probability_max[i]||0)}%</div></div>`}).join("");
}
function renderStats(){
 const c=state.forecast.current,d=state.forecast.daily;
 setText("humidity",Math.round(c.relative_humidity_2m)+"%");$("humidity-meter").style.width=c.relative_humidity_2m+"%";
 setText("wind",Math.round(c.wind_speed_10m));setText("wind-direction",compass(c.wind_direction_10m)+" · "+Math.round(c.wind_direction_10m)+"°");
 const uv=d.uv_index_max[0]??0;setText("uv",uv.toFixed(1));setText("uv-label",uv<3?"Low · today’s peak":uv<6?"Moderate · today’s peak":uv<8?"High · today’s peak":"Very high · today’s peak");
 setText("visibility",(c.visibility/1000).toFixed(1));setText("pressure",Math.round(c.surface_pressure));
 setText("sunrise",fmtTime(d.sunrise[0]));setText("sunset","Sunset "+fmtTime(d.sunset[0]));
}
function renderAir(){
 if(!state.air)return;const a=state.air,aqi=Math.round(a.european_aqi??a.us_aqi??0),category=aqi<=20?"Good":aqi<=40?"Fair":aqi<=60?"Moderate":aqi<=80?"Poor":aqi<=100?"Very poor":"Extremely poor";
 const color=aqi<=20?"#2cb98b":aqi<=40?"#b4bd45":aqi<=60?"#e6a64c":aqi<=80?"#df795c":"#ad67a5";
 $("aqi-number").textContent=aqi||"—";$("aqi-number").style.color=color;setText("aqi-category",category);setText("aqi-pill",category);
 setText("aqi-advice",aqi<=40?"Air quality is acceptable. Enjoy your usual outdoor activities.":"Sensitive groups should consider reducing prolonged outdoor exertion.");
 setText("pm25",`${(a.pm2_5??0).toFixed(1)} μg/m³`);setText("pm10",`${(a.pm10??0).toFixed(1)} μg/m³`);setText("ozone",`${(a.ozone??0).toFixed(1)} μg/m³`);
}
async function loadWeather(place){
 state.place=place;setText("city-name",place.name);setText("country-name",place.country||"");
 updateMap(true);
 $("condition").textContent="Finding your forecast…";
 const params=new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility",hourly:"temperature_2m,precipitation_probability,weather_code",daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max",timezone:"auto",forecast_days:"7"});
 try{
  const [forecast,air]=await Promise.all([
   fetch("https://api.open-meteo.com/v1/forecast?"+params).then(r=>{if(!r.ok)throw Error("Forecast service unavailable");return r.json()}),
   fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}&current=pm10,pm2_5,ozone,european_aqi,us_aqi&timezone=auto`).then(r=>r.ok?r.json():null).catch(()=>null)
  ]);
  state.forecast=forecast;state.air=air?.current||null;renderHero();renderHourly();renderDaily();renderStats();renderAir();updateMap();
 }catch(e){toast("Couldn't load weather. Check your connection and try again.");$("condition").textContent="Weather unavailable";console.error(e)}
}
async function searchCities(query){
 if(query.trim().length<2){$("suggestions").classList.remove("show");return}
 try{const url=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;const data=await fetch(url).then(r=>r.json());state.suggestions=data.results||[];
 $("suggestions").innerHTML=state.suggestions.map((p,i)=>`<button class="suggestion" type="button" data-index="${i}">${p.name}<small>${[p.admin1,p.country].filter(Boolean).join(", ")}</small></button>`).join("")||'<div class="suggestion">No cities found</div>';$("suggestions").classList.add("show");
 }catch(e){$("suggestions").classList.remove("show")}
}
function selectPlace(p){$("suggestions").classList.remove("show");$("city-search").value="";loadWeather({name:p.name,country:p.country,admin1:p.admin1,latitude:p.latitude,longitude:p.longitude})}
function updateMap(recenter=false){
 if(!state.map||!state.marker)return;
 const {latitude,longitude}=state.place;
 if(recenter)state.map.setView([latitude,longitude],9);
 const current=state.forecast?.current;
 const metric=!current?"—":state.layer==="temp"?`${temp(current.temperature_2m)}${unit()}`:state.layer==="rain"?`${current.precipitation} mm`: `${Math.round(current.wind_speed_10m)} km/h`;
 const layerName=state.layer==="temp"?"Temperature":state.layer==="rain"?"Rainfall":"Wind";
 const condition=current?`<br>${weatherInfo(current.weather_code)[0]}`:"<br>Loading current conditions…";
 const popup=`<b>${state.place.name}</b><br>${layerName}: ${metric}${condition}`;
 state.marker.setLatLng([latitude,longitude]).bindPopup(popup);
 updateMapStatus();
}
function updateMapStatus(){
 if(!state.map){setText("map-status","Map unavailable.");return}
 if(!state.mapTilesLoaded){setText("map-status",state.mapTileErrors?"Map tiles could not load. Check your connection.":"Loading map tiles…");return}
 const condition=state.forecast?` · ${weatherInfo(state.forecast.current.weather_code)[0]}`:"";
 setText("map-status",`Showing ${state.place.name}${condition}`);
}
function initMap() {
    const mapContainer = $("weather-map");

    if (typeof L === "undefined") {
        console.error("Leaflet library failed to load.");

        mapContainer.innerHTML = `
            <div style="
                padding: 40px;
                text-align: center;
                color: #64748b;
            ">
                <h3>Map unavailable</h3>
                <p>Leaflet JavaScript could not be loaded.</p>
                <button onclick="location.reload()">
                    Retry
                </button>
            </div>
        `;

        return;
    }

    console.log("Leaflet loaded successfully:", L.version);

    state.map = L.map("weather-map", {
        scrollWheelZoom: false,
        zoomControl: true
    }).setView(
        [state.place.latitude, state.place.longitude],
        9
    );

    const tiles = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }
    );

    tiles.on("loading", () => {
        clearTimeout(state.mapTileTimer);
        state.mapTilesLoaded = false;
        state.mapTileErrors = 0;
        state.mapTileSuccesses = 0;
        state.mapTileTimer = setTimeout(() => {
            state.mapTilesLoaded = state.mapTileSuccesses > 0;
            if (!state.mapTilesLoaded) state.mapTileErrors += 1;
            updateMapStatus();
        }, 12000);
        updateMapStatus();
    });
    tiles.on("tileload", () => {
        state.mapTileSuccesses += 1;
    });
    tiles.on("tileerror", () => {
        state.mapTileErrors += 1;
        updateMapStatus();
    });
    tiles.on("load", () => {
        clearTimeout(state.mapTileTimer);
        state.mapTilesLoaded = state.mapTileSuccesses > 0;
        updateMapStatus();
    });
    tiles.addTo(state.map);

    state.marker = L.marker([
        state.place.latitude,
        state.place.longitude
    ])
    .addTo(state.map)
    .bindPopup("Selected location");
}
async function loadPopular(){
 const cities=[["London","United Kingdom",51.5072,-.1276],["Tokyo","Japan",35.6762,139.6503],["New York","United States",40.7128,-74.006],["Dubai","United Arab Emirates",25.2048,55.2708]];
 const rows=await Promise.all(cities.map(async c=>{try{const d=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c[2]}&longitude=${c[3]}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`).then(r=>r.json());return {city:c,data:d}}catch{return null}}));
 $("popular-cities").innerHTML=rows.filter(Boolean).map(({city:c,data:d})=>{const w=weatherInfo(d.current.weather_code);return `<div class="city-row" data-city="${c[0]}"><div class="city-info"><span class="city-weather-icon">${w[1]}</span><div><strong>${c[0]}</strong><small>${c[1]} · ${w[0]}</small></div></div><div class="city-temp">${temp(d.current.temperature_2m)}${unit()}<small>H ${temp(d.daily.temperature_2m_max[0])}° · L ${temp(d.daily.temperature_2m_min[0])}°</small></div></div>`}).join("");
}
function refreshUnits(){if(state.forecast){renderHero();renderHourly();renderDaily();updateMap()}loadPopular()}
$("search-form").addEventListener("submit",e=>{e.preventDefault();const first=state.suggestions[0];if(first)selectPlace(first);else searchCities($("city-search").value)});
$("city-search").addEventListener("input",e=>{clearTimeout(state.timer);state.timer=setTimeout(()=>searchCities(e.target.value),260)});
$("suggestions").addEventListener("click",e=>{const b=e.target.closest("[data-index]");if(b)selectPlace(state.suggestions[Number(b.dataset.index)])});
document.addEventListener("click",e=>{if(!e.target.closest(".search-wrap"))$("suggestions").classList.remove("show")});
document.querySelectorAll("[data-unit]").forEach(b=>b.addEventListener("click",()=>{state.unit=b.dataset.unit;document.querySelectorAll("[data-unit]").forEach(x=>x.classList.toggle("selected",x===b));refreshUnits()}));
document.querySelectorAll("[data-layer]").forEach(b=>b.addEventListener("click",()=>{state.layer=b.dataset.layer;document.querySelectorAll("[data-layer]").forEach(x=>x.classList.toggle("selected",x===b));updateMap()}));
$("theme-toggle").addEventListener("click",()=>{document.body.classList.toggle("dark");$("theme-toggle").textContent=document.body.classList.contains("dark")?"☀":"☾"});
$("popular-cities").addEventListener("click",async e=>{const row=e.target.closest("[data-city]");if(!row)return;const name=row.dataset.city;try{const data=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`).then(r=>r.json());if(data.results?.[0])selectPlace(data.results[0]);else toast("Couldn't find that city.");}catch{toast("Couldn't load that city.");}});
(async function init(){initMap();await loadWeather(state.place);loadPopular();})();
