(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var atmosphere = document.getElementById('atmosphere');
  var badge = document.getElementById('weather-badge');
  var location = window.TV_HOME_CONFIG.weather;
  var refreshInterval = 15 * 60 * 1000;
  var retryInterval = 4 * 60 * 1000;
  var maxAge = 90 * 60 * 1000;
  var request = null;
  var lastAttempt = 0;
  var forecast = null;

  function pauseAnimation() {
    stage.classList.toggle('atmosphere-paused', document.hidden);
  }

  pauseAnimation();
  document.addEventListener('visibilitychange', pauseAnimation);
  if (!location || !location.name || typeof location.latitude !== 'number' ||
      typeof location.longitude !== 'number' || Math.abs(location.latitude) > 90 ||
      Math.abs(location.longitude) > 180) return;

  var cacheKey = 'tv_home_launcher_weather_' + location.latitude + '_' + location.longitude;
  var weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(location.latitude) +
    '&longitude=' + encodeURIComponent(location.longitude) +
    '&current=temperature_2m,weather_code,is_day&timeformat=unixtime&forecast_days=1';
  var icons = {
    sun: '<circle cx="14" cy="14" r="5"/><path d="M14 2v3m0 18v3M2 14h3m18 0h3M5.5 5.5l2 2m13 13 2 2m0-17-2 2m-13 13-2 2"/>',
    moon: '<path d="M23 17A10 10 0 0 1 11 5a10 10 0 1 0 12 12Z"/>',
    cloud: '<path d="M7 20h13a4 4 0 0 0 0-8h-1A6 6 0 0 0 7.5 11 4.5 4.5 0 0 0 7 20Z"/>',
    fog: '<path d="M5 9h16M3 14h22M7 19h14"/>',
    rain: '<path d="M7 16h13a4 4 0 0 0 0-8h-1A6 6 0 0 0 7.5 7 4.5 4.5 0 0 0 7 16Z M9 20l-2 4m8-4-2 4m8-4-2 4"/>',
    snow: '<path d="M14 3v22M4.5 8.5l19 11M4.5 19.5l19-11"/>',
    storm: '<path d="M7 16h13a4 4 0 0 0 0-8h-1A6 6 0 0 0 7.5 7 4.5 4.5 0 0 0 7 16Z M14 16l-3 5h5l-3 5"/>'
  };

  function condition(code, daylight) {
    if (code === 0) return [daylight ? 'sun' : 'moon', 'Despejado'];
    if (code <= 3) return ['cloud', 'Nubes'];
    if (code === 45 || code === 48) return ['fog', 'Niebla'];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['snow', 'Nieve'];
    if (code >= 95) return ['storm', 'Tormenta'];
    return ['rain', 'Lluvia'];
  }

  function fresh(data) {
    return data && isFinite(data.time) && Math.abs(Date.now() - data.time * 1000) < maxAge &&
      typeof data.temperature_2m === 'number' && isFinite(data.temperature_2m) &&
      typeof data.weather_code === 'number' && (data.is_day === 0 || data.is_day === 1);
  }

  function paint() {
    if (!fresh(forecast)) {
      badge.hidden = true;
      atmosphere.removeAttribute('data-sky');
      return;
    }
    var sky = condition(forecast.weather_code, forecast.is_day);
    var temperature = Math.round(forecast.temperature_2m) + ' °C';
    badge.querySelector('.weather-symbol').innerHTML =
      '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[sky[0]] + '</svg>';
    badge.querySelector('.weather-temperature').textContent = temperature;
    badge.querySelector('.weather-location').textContent = location.name;
    badge.setAttribute('aria-label', location.name + ', ' + temperature + ', ' + sky[1] + '. Open-Meteo.');
    badge.hidden = false;
    atmosphere.setAttribute('data-sky', sky[0]);
  }

  function refresh() {
    var now = Date.now();
    if (document.hidden || request || now - lastAttempt < (fresh(forecast) ? refreshInterval : retryInterval)) return;
    lastAttempt = now;
    request = new XMLHttpRequest();
    request.open('GET', weatherUrl, true);
    request.timeout = 6000;
    request.onloadend = function () {
      try {
        var current = request.status === 200 ? JSON.parse(request.responseText).current : null;
        if (fresh(current)) {
          forecast = current;
          localStorage.setItem(cacheKey, JSON.stringify(current));
        }
      } catch (error) {}
      request = null;
      paint();
    };
    try { request.send(); } catch (error) { request = null; }
  }

  try { forecast = JSON.parse(localStorage.getItem(cacheKey)); } catch (error) {}
  paint();
  refresh();
  setInterval(function () {
    if (!fresh(forecast) && !badge.hidden) paint();
    refresh();
  }, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      paint();
      refresh();
    }
  });
}());
