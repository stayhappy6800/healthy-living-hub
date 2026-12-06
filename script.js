const $ = id => document.getElementById(id);

const topics = [
  {
    icon: '🥗', name: 'Nutrition',
    copy: 'Eat a variety of foods, including fruits, vegetables, whole grains and protein-rich foods. Choose balanced meals that fit your needs.',
    action: 'Add a fruit or vegetable to a meal you already enjoy.',
    details: ['Try a mix of food groups across the day. For example, pair brown rice with beans and vegetables.', 'Frozen vegetables and canned beans are useful ingredients to keep on hand.'],
    source: 'NHS Eatwell Guide',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/'
  },
  {
    icon: '🚶', name: 'Exercise',
    copy: 'Find movement you enjoy. Walking, cycling, dancing and active breaks are ways to move throughout the day. Build up gradually.',
    action: 'Take a short walk during one of your usual breaks.',
    details: ['Short bouts of activity can add up over the week. Choose a pace and activity that work for you.', 'Strength-building activities can take different forms, including resistance bands and body-weight exercises.'],
    source: 'CDC overview of physical activity for adults',
    url: 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html'
  },
  {
    icon: '🌙', name: 'Sleep',
    copy: 'Keep a consistent sleep schedule and create a quiet, comfortable bedtime routine. Sleep needs vary by age.',
    action: 'Set a reminder for the time you want to start winding down tonight.',
    details: ['Keep wake-up time as consistent as you can, including on days off.', 'Try a quiet, cool room and turn off electronic devices at least 30 minutes before bed.'],
    source: 'CDC guide to sleep',
    url: 'https://www.cdc.gov/sleep/about/index.html'
  },
  {
    icon: '💧', name: 'Hydration',
    copy: 'Drink water regularly and adjust for activity, heat and your individual needs. Follow any fluid limits recommended by your clinician.',
    action: 'Keep a glass or bottle of water where you’ll see it during the day.',
    details: ['Fluids come from drinks and some foods. The water tracker records the water you choose to log.', 'Your fluid needs can change on hot days or when you’re active for longer than usual.'],
    source: 'NHS guide to water and hydration',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/'
  },
  {
    icon: '🌱', name: 'Mental well-being',
    copy: 'Make time for enjoyable activities, breaks and supportive relationships. Reach out to a trusted person or professional if you need help.',
    action: 'Send a quick check-in to someone you enjoy talking with.',
    details: ['Make time for activities that help you feel connected, such as a shared meal or a call with a friend.', 'A short pause to notice your surroundings is one way to practice mindfulness during a busy day.'],
    source: 'NHS steps to mental wellbeing',
    url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/'
  }
];

for (const { icon, name, copy, action, details, source, url } of topics) {
  const link = document.createElement('a');
  link.className = 'card topic';
  link.href = '#health/' + encodeURIComponent(name);
  link.innerHTML = '<span class="icon-badge glow-icon" aria-hidden="true">' + icon + '</span><strong>' + name +
    '</strong><span class="card-link">Learn more <span aria-hidden="true">→</span></span>';
  $('topics').append(link);

  const jump = document.createElement('a');
  jump.href = link.hash;
  jump.textContent = name;
  $('guide-links').append(jump);

  const article = document.createElement('article');
  article.className = 'card';
  article.id = 'topic-' + name;
  article.innerHTML = '<h2 class="icon-heading" tabindex="-1"><span class="icon-badge glow-icon" aria-hidden="true">' + icon + '</span> ' + name + '</h2><p>' + copy +
    '</p><ul class="guide-points"><li>' + details.join('</li><li>') +
    '</li></ul><p class="try-today"><strong>Try today</strong> ' + action +
    '</p><a class="guide-source" href="' + url + '">' + source + '</a>';
  $('articles').append(article);
}

function route(moveFocus = false) {
  const [page, detail] = location.hash.slice(1).split('/');
  const active = ['home', 'health', 'tools', 'live'].includes(page) ? page : 'home';
  document.querySelectorAll('.page').forEach(section => {
    section.hidden = section.id !== active;
  });
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $('nav').classList.remove('open');
  $('menu').setAttribute('aria-expanded', 'false');

  let target;
  if (active === 'health' && detail) {
    try {
      target = $('topic-' + decodeURIComponent(detail));
    } catch {
      // A malformed link still opens the health page.
    }
  }
  if (active === 'tools' && (detail === 'water' || detail === 'habits')) {
    target = $('tool-' + detail);
  }

  if (moveFocus) (target?.querySelector('h2') ?? $(active).querySelector('h1')).focus({ preventScroll: true });
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => route(true));
$('menu').onclick = () => {
  $('menu').setAttribute('aria-expanded', String($('nav').classList.toggle('open')));
};

const artToggle = $('toggle-art');
artToggle.onclick = () => {
  const paused = artToggle.parentElement.classList.toggle('paused');
  artToggle.setAttribute('aria-pressed', String(paused));
  artToggle.firstElementChild.textContent = paused ? '▶' : '⏸';
};

const tips = [
  'Take a short walk during your daily breaks.',
  'Keep a water bottle nearby.',
  'Try a consistent bedtime.',
  'Add a fruit or vegetable to a meal.',
  'Take a screen break and stretch.'
];
let tip = 0;
$('next').onclick = () => {
  $('tip').textContent = tips[++tip % tips.length];
};

const labels = [
  'Move your body',
  'Eat a fruit or vegetable',
  'Drink water regularly',
  'Make time to relax',
  'Follow your sleep routine'
];
const progressKey = 'hlh-progress';
const dayKey = date => date.toLocaleDateString('en-CA');
const todayFormat = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
const blankProgress = day => ({ day, water: 0, goal: 8, habits: [] });

function readProgress(fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    if (saved?.day === fallback.day) return { ...fallback, ...saved };
  } catch {
    // Browser storage can be unavailable. Keep the current session's progress.
  }
  return fallback;
}
let state = readProgress(blankProgress(dayKey(new Date())));

function renderProgress() {
  const waterText = state.water + ' of ' + state.goal + ' cups';
  const habitText = state.habits.length + ' of ' + labels.length + ' completed';
  const visibleDate = todayFormat.format(new Date());
  if ($('today-date').textContent !== visibleDate) $('today-date').textContent = visibleDate;

  for (const id of ['today-water-text', 'waterText']) {
    if ($(id).textContent !== waterText) $(id).textContent = waterText;
  }
  for (const id of ['today-habits-text', 'habitText']) {
    if ($(id).textContent !== habitText) $(id).textContent = habitText;
  }
  for (const id of ['today-water-bar', 'waterBar']) {
    $(id).max = state.goal;
    $(id).value = state.water;
  }
  for (const id of ['today-habits-bar', 'habitBar']) {
    $(id).max = labels.length;
    $(id).value = state.habits.length;
  }
  $('goal').value = state.goal;
  document.querySelectorAll('#habits input').forEach((checkbox, index) => {
    checkbox.checked = state.habits.includes(index);
  });
}

function updateProgress(change) {
  const day = dayKey(new Date());
  state = readProgress(state.day === day ? state : blankProgress(day));
  change(state);
  try {
    localStorage.setItem(progressKey, JSON.stringify(state));
  } catch {
    // Tracking still works for the current session.
  }
  renderProgress();
}

labels.forEach((label, index) => {
  const row = document.createElement('label');
  row.className = 'habit';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.onchange = () => {
    updateProgress(progress => {
      progress.habits = checkbox.checked
        ? [...new Set([...progress.habits, index])]
        : progress.habits.filter(habit => habit !== index);
    });
  };
  row.append(checkbox, document.createTextNode(label));
  $('habits').append(row);
});
const addCup = () => updateProgress(progress => { progress.water++; });
$('add').onclick = addCup;
$('log-cup').onclick = addCup;
$('subtract').onclick = () => {
  updateProgress(progress => { progress.water = Math.max(0, progress.water - 1); });
};
$('goal').onchange = () => {
  const goal = Math.min(30, Math.max(1, Math.round(Number($('goal').value) || 8)));
  updateProgress(progress => { progress.goal = goal; });
};
$('reset').onclick = () => {
  updateProgress(progress => {
    progress.water = 0;
    progress.habits = [];
  });
};

function refreshDay() {
  const day = dayKey(new Date());
  if (state.day !== day) {
    state = readProgress(blankProgress(day));
    renderProgress();
  }
}
window.addEventListener('storage', event => {
  if (event.key === progressKey || event.key === null) {
    state = readProgress(blankProgress(dayKey(new Date())));
    renderProgress();
  }
});
document.addEventListener('visibilitychange', refreshDay);
setInterval(refreshDay, 60_000);
renderProgress();

function condition(code) {
  if (!Number.isFinite(code)) return 'Conditions unavailable';
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorms';
}

async function json(url, params, signal) {
  const response = await fetch(url + '?' + new URLSearchParams(params), { signal });
  if (!response.ok) throw new Error('Service unavailable');
  return response.json();
}

const dayFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC'
});
const clockFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const weatherValue = (value, unit = '') => Number.isFinite(value) ? Math.round(value) + unit : '—';
const temperature = value => weatherValue(value, '°F');
const placeName = place => [place.name, place.admin1, place.country].filter(Boolean).join(', ');

function localClock(value) {
  // Open-Meteo supplies wall-clock times in the selected city's time zone.
  const date = new Date(value + 'Z');
  return Number.isFinite(date.valueOf()) ? clockFormat.format(date) : '—';
}

function weatherText(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function currentWeather(current, daily) {
  const direction = Number.isFinite(current.wind_direction_10m)
    ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(current.wind_direction_10m / 45) % 8]
    : '';
  const wind = Number.isFinite(current.wind_speed_10m)
    ? [direction, weatherValue(current.wind_speed_10m, ' mph')].filter(Boolean).join(' ')
    : '—';
  const details = document.createElement('dl');
  details.className = 'weather-metrics';
  const dayIndex = daily.time.indexOf(current.time.slice(0, 10));
  const metrics = [
    ['Feels like', temperature(current.apparent_temperature)],
    ['Humidity', weatherValue(current.relative_humidity_2m, '%')],
    ['Wind', wind],
    ['Wind gusts', weatherValue(current.wind_gusts_10m, ' mph')],
    ['Peak UV today', daily.uv_index_max?.[dayIndex] ?? '—'],
    ['Sunrise', localClock(daily.sunrise?.[dayIndex])],
    ['Sunset', localClock(daily.sunset?.[dayIndex])]
  ];
  for (const [name, value] of metrics) {
    const tile = document.createElement('div');
    tile.append(weatherText('dt', name), weatherText('dd', value));
    details.append(tile);
  }
  return details;
}

function locationMap(place) {
  const { latitude, longitude } = place;
  const map = document.createElement('section');
  map.className = 'weather-map';
  const heading = weatherText('h3', 'Location map');
  map.append(heading);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 85.05 || Math.abs(longitude) > 180) {
    map.append(weatherText('p', 'A map is unavailable for this location.'));
    return map;
  }

  const latitudeRadius = 0.065;
  const longitudeRadius = latitudeRadius / Math.cos(latitude * Math.PI / 180);
  const bounds = [Math.max(-180, longitude - longitudeRadius), Math.max(-85.05, latitude - latitudeRadius),
    Math.min(180, longitude + longitudeRadius), Math.min(85.05, latitude + latitudeRadius)];
  const mapUrl = new URL('https://www.openstreetmap.org/export/embed.html');
  mapUrl.search = new URLSearchParams({ bbox: bounds.join(','), layer: 'mapnik', marker: latitude + ',' + longitude });
  const frame = document.createElement('iframe');
  frame.title = 'Map of ' + placeName(place);
  frame.loading = 'lazy';
  frame.src = mapUrl.href;
  const link = weatherText('a', 'Open larger map');
  link.href = 'https://www.openstreetmap.org/?' + new URLSearchParams({ mlat: latitude, mlon: longitude }) +
    '#map=12/' + latitude + '/' + longitude;
  const credit = weatherText('a', '© OpenStreetMap contributors');
  credit.href = 'https://www.openstreetmap.org/copyright';
  const links = document.createElement('div');
  links.className = 'weather-map-links';
  links.append(link, credit);
  map.append(frame, links);
  return map;
}

function hourlyForecast(hourly, currentTime) {
  const outlook = document.createElement('section');
  outlook.className = 'weather-outlook';
  outlook.append(weatherText('h3', 'Next 8 hours'));
  const start = hourly?.time?.findIndex(time => time > currentTime) ?? -1;
  if (start < 0) {
    outlook.append(weatherText('p', 'Hourly details are currently unavailable.'));
    return outlook;
  }
  const list = document.createElement('ol');
  list.className = 'hourly-forecast';
  for (let i = start; i < Math.min(start + 8, hourly.time.length); i++) {
    const time = hourly.time[i];
    const hour = document.createElement('time');
    hour.dateTime = time;
    const date = time.slice(0, 10) !== currentTime.slice(0, 10)
      ? dayFormat.format(new Date(time.slice(0, 10) + 'T00:00:00Z')) + ', '
      : '';
    hour.textContent = date + localClock(time);
    const row = document.createElement('li');
    const chance = hourly.precipitation_probability?.[i];
    row.append(hour, weatherText('strong', temperature(hourly.temperature_2m?.[i])),
      weatherText('span', condition(hourly.weather_code?.[i])),
      weatherText('span', Number.isFinite(chance) ? chance + '% precipitation' : 'Precipitation unavailable'));
    list.append(row);
  }
  outlook.append(list);
  outlook.append(weatherText('p', 'Precipitation chances cover the hour ending at the time shown.', 'forecast-note'));
  return outlook;
}

function forecastList(daily) {
  const list = document.createElement('ul');
  list.className = 'forecast';
  list.setAttribute('aria-label', 'Five-day forecast');

  daily.time.forEach((day, i) => {
    const row = document.createElement('li');
    const date = document.createElement('time');
    date.dateTime = day;
    // Interpret the forecast city's calendar date independently of the visitor's time zone.
    date.textContent = dayFormat.format(new Date(day + 'T00:00:00Z'));

    const description = document.createElement('span');
    description.textContent = condition(daily.weather_code[i]);
    const range = document.createElement('span');
    range.textContent = 'High ' + temperature(daily.temperature_2m_max[i]) +
      ' · Low ' + temperature(daily.temperature_2m_min[i]);
    const chance = daily.precipitation_probability_max[i];
    const precipitation = document.createElement('span');
    precipitation.textContent = Number.isFinite(chance)
      ? chance + '% peak precipitation chance'
      : 'Precipitation unavailable';
    row.append(date, description, range, precipitation);
    list.append(row);
  });
  return list;
}

function weatherWidget(id, full) {
  const root = $(id);
  const inputId = id + '-city';
  const listId = id + '-cities';
  root.innerHTML = '<form class="weather-search"><div class="city-field"><label for="' + inputId + '">City</label>' +
    '<input id="' + inputId + '" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" ' +
    'aria-controls="' + listId + '" autocomplete="off" required minlength="2" placeholder="e.g. Albany">' +
    '<ul id="' + listId + '" class="city-suggestions" role="listbox" aria-label="Matching cities" hidden></ul></div>' +
    '<button>Search</button></form><p class="city-feedback" role="status"></p>' +
    '<p class="weather-status" role="status">Start typing a city, then choose a match.</p><div class="result"></div>';
  const form = root.querySelector('form');
  const input = root.querySelector('input');
  const list = $(listId);
  const feedback = root.querySelector('.city-feedback');
  const status = root.querySelector('.weather-status');
  const result = root.querySelector('.result');
  let forecastRequest;
  let lookupRequest;
  let lookupTimer;
  let matches = [];
  let matchesFor = '';
  let selectedPlace;
  let activeIndex = -1;

  function showStatus(message, announceOnly = false) {
    status.classList.toggle('visually-hidden', announceOnly);
    status.textContent = message;
  }

  async function load(place) {
    forecastRequest?.abort();
    const controller = new AbortController();
    forecastRequest = controller;
    result.replaceChildren();
    showStatus('Loading forecast…');
    try {
      const params = {
        latitude: place.latitude,
        longitude: place.longitude,
        current: 'temperature_2m,weather_code',
        temperature_unit: 'fahrenheit',
        timezone: 'auto',
        forecast_days: 5
      };
      if (full) {
        params.current += ',apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m';
        params.hourly = 'temperature_2m,precipitation_probability,weather_code';
        params.daily = 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,uv_index_max,sunrise,sunset';
        params.wind_speed_unit = 'mph';
      }
      const data = await json('https://api.open-meteo.com/v1/forecast', params, controller.signal);
      if (controller.signal.aborted) return;

      const title = weatherText(full ? 'h2' : 'h3', placeName(place));
      const current = weatherText('p', temperature(data.current.temperature_2m) + ' · ' + condition(data.current.weather_code), 'weather-current');
      if (full) {
        const summary = document.createElement('div');
        summary.className = 'weather-summary';
        const modelTime = localClock(data.current.time) + ' local time';
        summary.append(title, current, weatherText('p', 'Model conditions as of ' + modelTime, 'weather-asof'),
          currentWeather(data.current, data.daily));
        const overview = document.createElement('div');
        overview.className = 'weather-overview';
        overview.append(summary, locationMap(place));
        const daily = document.createElement('section');
        daily.className = 'weather-outlook';
        daily.append(weatherText('h3', 'Five-day outlook'), forecastList(data.daily));
        result.replaceChildren(overview, hourlyForecast(data.hourly, data.current.time), daily,
          weatherText('p', 'Times are local to the selected city. Check local alerts and conditions before heading outside.', 'forecast-note'));
      } else {
        result.replaceChildren(title, current);
      }
      showStatus('Weather loaded for ' + placeName(place) + '.', true);
    } catch {
      if (!controller.signal.aborted) showStatus('Could not load weather. Please try again.');
    }
  }

  function cancelLookup() {
    clearTimeout(lookupTimer);
    lookupRequest?.abort();
  }

  function closeSuggestions() {
    list.children[activeIndex]?.setAttribute('aria-selected', 'false');
    activeIndex = -1;
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function openSuggestions() {
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function choose(place) {
    cancelLookup();
    selectedPlace = place;
    input.value = placeName(place);
    closeSuggestions();
    feedback.textContent = '';
    input.focus({ preventScroll: true });
    load(place);
  }

  async function searchCities(city, submitted = false) {
    cancelLookup();
    const controller = new AbortController();
    lookupRequest = controller;
    feedback.textContent = 'Finding cities…';
    try {
      const data = await json('https://geocoding-api.open-meteo.com/v1/search', {
        name: city, count: 5, language: 'en', format: 'json'
      }, controller.signal);
      if (controller.signal.aborted) return;
      matches = data.results ?? [];
      matchesFor = city;
      if (!matches.length) {
        feedback.textContent = 'No cities found. Try another spelling.';
        return;
      }
      if (submitted && matches.length === 1) {
        choose(matches[0]);
        return;
      }
      list.replaceChildren(...matches.map((place, index) => {
        const option = document.createElement('li');
        option.id = listId + '-' + index;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-label', placeName(place));
        option.setAttribute('aria-selected', 'false');
        option.append(weatherText('strong', place.name));
        const region = [place.admin1 !== place.name ? place.admin1 : '', place.country].filter(Boolean).join(', ');
        if (region) option.append(weatherText('span', region));
        option.onclick = () => choose(place);
        return option;
      }));
      if (submitted) input.focus();
      openSuggestions();
      feedback.textContent = '';
    } catch {
      if (!controller.signal.aborted) feedback.textContent = 'City search is unavailable. Try again in a moment.';
    }
  }

  function queueLookup() {
    cancelLookup();
    selectedPlace = undefined;
    matches = [];
    matchesFor = '';
    closeSuggestions();
    feedback.textContent = '';
    const city = input.value.trim();
    if (city.length >= 3) lookupTimer = setTimeout(() => searchCities(city), 275);
  }

  input.oninput = event => { if (!event.isComposing) queueLookup(); };
  input.addEventListener('compositionend', queueLookup);
  input.onfocus = () => {
    if (!selectedPlace && matches.length && input.value.trim() === matchesFor) openSuggestions();
  };
  input.onblur = () => {
    cancelLookup();
    closeSuggestions();
    feedback.textContent = '';
  };
  // Pointer selection keeps focus on the combobox until the option click runs.
  list.onmousedown = event => event.preventDefault();

  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      if (!list.hidden) event.preventDefault();
      cancelLookup();
      closeSuggestions();
      feedback.textContent = '';
    }
    if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || !matches.length || selectedPlace) return;

    event.preventDefault();
    openSuggestions();
    list.children[activeIndex]?.setAttribute('aria-selected', 'false');
    const step = event.key === 'ArrowDown' ? 1 : -1;
    activeIndex = activeIndex === -1 && step < 0 ? matches.length - 1
      : Math.max(0, Math.min(matches.length - 1, activeIndex + step));
    const option = list.children[activeIndex];
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  };

  form.onsubmit = event => {
    event.preventDefault();
    const city = input.value.trim();
    if (city.length < 2) {
      feedback.textContent = 'Enter at least two characters to find a city.';
    } else if (selectedPlace || activeIndex >= 0) {
      choose(selectedPlace ?? matches[activeIndex]);
    } else if (matchesFor === city && matches.length) {
      if (matches.length === 1) choose(matches[0]);
      else {
        input.focus();
        openSuggestions();
      }
    } else {
      searchCities(city, true);
    }
  };
}

weatherWidget('homeWeather', false);
weatherWidget('liveWeather', true);
route();
