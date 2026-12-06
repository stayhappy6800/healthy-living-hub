const $ = id => document.getElementById(id);

const topics = [
  {
    icon: '🥗', name: 'Nutrition',
    copy: 'Eat a variety of foods, including fruits, vegetables, whole grains and protein-rich foods. Choose balanced meals that fit your needs.',
    action: 'Add a fruit or vegetable to a meal you already enjoy.',
    source: 'NHS Eatwell Guide',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/'
  },
  {
    icon: '🚶', name: 'Exercise',
    copy: 'Find movement you enjoy. Walking, cycling, dancing and active breaks are ways to move throughout the day. Build up gradually.',
    action: 'Take a short walk during one of your usual breaks.',
    source: 'CDC overview of physical activity for adults',
    url: 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html'
  },
  {
    icon: '🌙', name: 'Sleep',
    copy: 'Keep a consistent sleep schedule and create a quiet, comfortable bedtime routine. Sleep needs vary by age.',
    action: 'Set a reminder for the time you want to start winding down tonight.',
    source: 'CDC guide to sleep',
    url: 'https://www.cdc.gov/sleep/about/index.html'
  },
  {
    icon: '💧', name: 'Hydration',
    copy: 'Drink water regularly and adjust for activity, heat and your individual needs. Follow any fluid limits recommended by your clinician.',
    action: 'Keep a glass or bottle of water where you’ll see it during the day.',
    source: 'NHS guide to water and hydration',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/'
  },
  {
    icon: '🌱', name: 'Mental well-being',
    copy: 'Make time for enjoyable activities, breaks and supportive relationships. Reach out to a trusted person or professional if you need help.',
    action: 'Send a quick check-in to someone you enjoy talking with.',
    source: 'NHS steps to mental wellbeing',
    url: 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/five-steps-to-mental-wellbeing/'
  }
];

for (const { icon, name, copy, action, source, url } of topics) {
  const link = document.createElement('a');
  link.className = 'card topic';
  link.href = '#health/' + encodeURIComponent(name);
  link.innerHTML = '<span class="icon-badge glow-icon" aria-hidden="true">' + icon + '</span><strong>' + name +
    '</strong><span class="card-link">Learn more <span aria-hidden="true">→</span></span>';
  $('topics').append(link);

  const article = document.createElement('article');
  article.className = 'card';
  article.id = 'topic-' + name;
  article.innerHTML = '<h2 class="icon-heading" tabindex="-1"><span class="icon-badge glow-icon" aria-hidden="true">' + icon + '</span> ' + name + '</h2><p>' + copy +
    '</p><p class="try-today"><strong>Try today</strong> ' + action +
    '</p><a href="' + url + '">' + source + '</a>';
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
const temperature = value => Number.isFinite(value) ? Math.round(value) + '°F' : '—';
const placeName = place => [place.name, place.admin1, place.country].filter(Boolean).join(', ');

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
      ? chance + '% precipitation'
      : 'Precipitation unavailable';
    row.append(date, description, range, precipitation);
    list.append(row);
  });
  return list;
}

function weatherWidget(id, full) {
  const root = $(id);
  root.innerHTML = '<form><label class="cityLabel">City <input required minlength="2" placeholder="e.g. Albany"></label>' +
    '<button>Search</button></form><div class="choices"></div>' +
    '<p class="weather-status" role="status">Enter a city to see live weather.</p><div class="result"></div>';
  const form = root.querySelector('form');
  const input = root.querySelector('input');
  const choices = root.querySelector('.choices');
  const status = root.querySelector('.weather-status');
  const result = root.querySelector('.result');
  let request;

  async function load(place) {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    result.replaceChildren();
    status.textContent = 'Loading forecast…';
    try {
      const data = await json('https://api.open-meteo.com/v1/forecast', {
        latitude: place.latitude,
        longitude: place.longitude,
        current: 'temperature_2m,weather_code',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code',
        temperature_unit: 'fahrenheit',
        timezone: 'auto',
        forecast_days: 5
      }, controller.signal);
      if (controller.signal.aborted) return;

      const title = document.createElement('h3');
      title.textContent = placeName(place);
      const current = document.createElement('p');
      current.textContent = temperature(data.current.temperature_2m) + ' · ' + condition(data.current.weather_code);
      const note = document.createElement('p');
      note.textContent = 'Check local alerts and conditions before heading outside.';
      const content = [title, current, note];
      if (full) content.push(forecastList(data.daily));
      result.replaceChildren(...content);
      status.textContent = 'Weather loaded for ' + placeName(place) + '.';
    } catch {
      if (!controller.signal.aborted) status.textContent = 'Could not load weather. Please try again.';
    }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const city = input.value.trim();
    if (city.length < 2) {
      status.textContent = 'Enter at least two characters to find a city.';
      return;
    }

    request?.abort();
    const controller = new AbortController();
    request = controller;
    choices.replaceChildren();
    result.replaceChildren();
    status.textContent = 'Searching…';
    try {
      const data = await json('https://geocoding-api.open-meteo.com/v1/search', {
        name: city, count: 5, language: 'en', format: 'json'
      }, controller.signal);
      if (controller.signal.aborted) return;
      if (!data.results?.length) {
        status.textContent = 'No cities found. Try another spelling.';
        return;
      }

      if (data.results.length > 1) {
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Choose a matching city');
        data.results.forEach((place, index) => select.add(new Option(placeName(place), index)));
        select.onchange = () => load(data.results[Number(select.value)]);
        choices.append(select);
      }
      await load(data.results[0]);
    } catch {
      if (!controller.signal.aborted) {
        status.textContent = 'Search failed. Check your internet connection and try again.';
      }
    }
  };
}

weatherWidget('homeWeather', false);
weatherWidget('liveWeather', true);
route();
