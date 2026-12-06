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
  link.className = 'topic';
  link.href = '#health/' + encodeURIComponent(name);
  link.innerHTML = '<span class="glow-icon" aria-hidden="true">' + icon + '</span><strong>' + name + '</strong><br>Learn more →';
  $('topics').append(link);

  const article = document.createElement('article');
  article.className = 'card';
  article.id = 'topic-' + name;
  article.innerHTML = '<h2 tabindex="-1"><span class="glow-icon" aria-hidden="true">' + icon + '</span> ' + name + '</h2><p>' + copy +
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
const today = () => new Date().toLocaleDateString('en-CA');
let state = { day: today(), water: 0, goal: 8, habits: [] };
try {
  const saved = JSON.parse(localStorage.getItem('hlh-progress'));
  if (saved?.day === today()) state = { ...state, ...saved };
} catch {
  // Tracking still works for the current session.
}

function renderProgress() {
  $('goal').value = state.goal;
  $('waterText').textContent = state.water + ' of ' + state.goal + ' cups';
  $('waterBar').max = state.goal;
  $('waterBar').value = state.water;
  document.querySelectorAll('#habits input').forEach((checkbox, index) => {
    checkbox.checked = state.habits.includes(index);
  });
  $('habitText').textContent = state.habits.length + ' of ' + labels.length + ' completed';
  $('habitBar').value = state.habits.length;
  try {
    localStorage.setItem('hlh-progress', JSON.stringify(state));
  } catch {
    // Tracking still works for the current session.
  }
}

labels.forEach((label, index) => {
  const row = document.createElement('label');
  row.className = 'habit';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.onchange = () => {
    state.habits = checkbox.checked
      ? [...new Set([...state.habits, index])]
      : state.habits.filter(habit => habit !== index);
    renderProgress();
  };
  row.append(checkbox, document.createTextNode(label));
  $('habits').append(row);
});
$('add').onclick = () => {
  state.water++;
  renderProgress();
};
$('subtract').onclick = () => {
  state.water = Math.max(0, state.water - 1);
  renderProgress();
};
$('goal').onchange = () => {
  state.goal = Math.min(30, Math.max(1, Math.round(Number($('goal').value) || 8)));
  renderProgress();
};
$('reset').onclick = () => {
  state.water = 0;
  state.habits = [];
  renderProgress();
};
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
