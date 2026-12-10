(function () {
  'use strict';

  var config = window.TV_HOME_CONFIG;
  var stage = document.getElementById('stage');
  var app = document.getElementById('app');
  var dialog = document.getElementById('dialog');
  var toast = document.getElementById('toast');
  var pageSize = 12;
  var storagePrefix = 'tv_home_launcher_';
  var pages = { home: 'Inicio', all: 'Todo', settings: 'Ajustes' };
  var themes = { sunset: 'Eclipse', ocean: 'Verde polar', purple: 'Violeta' };
  var allShortcuts = config.inputs.concat(config.apps);
  var byKey = Object.create(null);
  var pagesByName = { home: renderHome, all: renderCatalog, settings: renderSettings };
  var brandMark = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 29 32 9 55 29 M16 29v23h32V29" ' +
    'fill="none" stroke="white" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M27 29v16l14-8z" fill="white"/></svg>';
  var appMarks = {
    youtube: '<svg width="124" height="88" viewBox="0 0 124 88" aria-hidden="true">' +
      '<rect x="3" y="7" width="118" height="74" rx="22" fill="#ff0634"/><path d="M52 26L52 63 82 44.5Z" fill="white"/></svg>',
    netflix: '<span class="netflix-logo" aria-hidden="true">N</span>',
    prime: '<span class="logotype" aria-hidden="true">prime <span style="color:#36bcff">video</span></span>',
    spotify: '<span class="spotify-logo" aria-hidden="true"><svg viewBox="0 0 100 100">' +
      '<path d="M16 37 Q49 26 84 42 M22 53 Q51 45 79 59 M28 68 Q50 62 73 74" ' +
      'fill="none" stroke="#0c3d29" stroke-width="8" stroke-linecap="round"/></svg></span>',
    live: '<span class="tv-logo" aria-hidden="true"></span>'
  };

  allShortcuts.forEach(function (item) { byKey[item.key] = item; });
  var page = 'home';
  var catalogPage = 0;
  var focusIndex = 0;
  var editor = null;
  var toastTimer;
  var destinations = read('destinations', {});
  var theme = read('theme', 'sunset');
  var favorites = read('favorites', config.favorites.slice());

  if (!Object.prototype.hasOwnProperty.call(themes, theme)) theme = 'sunset';
  if (!Array.isArray(favorites) || favorites.length !== config.favorites.length ||
      favorites.some(function (key) { return config.favorites.indexOf(key) < 0; })) {
    favorites = config.favorites.slice();
  }
  if (!destinations || typeof destinations !== 'object') destinations = {};

  function read(key, fallback) {
    try {
      var value = localStorage.getItem(storagePrefix + key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) { return fallback; }
  }

  function save(key, value) {
    try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); } catch (error) {}
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fit() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.left = Math.round((window.innerWidth - 1920 * scale) / 2) + 'px';
    stage.style.top = Math.round((window.innerHeight - 1080 * scale) / 2) + 'px';
    stage.style.transform = 'scale(' + scale + ')';
  }

  function clock() {
    var now = new Date();
    var hours = ('0' + now.getHours()).slice(-2);
    var minutes = ('0' + now.getMinutes()).slice(-2);
    document.getElementById('clock').textContent = hours + ':' + minutes;
  }

  function header() {
    var nav = Object.keys(pages).map(function (name) {
      var active = name === page;
      return '<button class="nav-btn' + (active ? ' active' : '') + '" data-action="page:' + name + '"' +
        (active ? ' aria-current="page"' : '') + '>' + pages[name] + '</button>';
    }).join('');
    return '<header class="header"><div class="brandmark">' + brandMark + '</div>' +
      '<div class="brandcopy"><div class="brandtitle">TV Home <span>Launcher</span></div></div>' +
      '<nav class="nav" aria-label="Menú principal">' + nav + '</nav><div class="clock" id="clock"></div></header>';
  }

  function badge(item) {
    return '<span class="app-monogram" aria-hidden="true">' + escapeHtml(item.mark) + '</span>';
  }

  function homeCard(item) {
    var mark = appMarks[item.key] || badge(item);
    return '<button class="app-card ' + escapeHtml(item.style || item.key) + '" data-action="launch:' +
      escapeHtml(item.key) + '"><span class="card-inner"><span class="logo-area">' + mark +
      '</span><span class="card-title">' + escapeHtml(item.name) + '</span></span></button>';
  }

  function catalogCard(item) {
    return '<button class="library-card ' + escapeHtml(item.style || item.key) + '" data-action="launch:' +
      escapeHtml(item.key) + '">' + badge(item) + '<span class="lib-label">' +
      escapeHtml(item.name) + '</span></button>';
  }

  function inputs(homeOnly) {
    return config.inputs.filter(function (item) {
      return !homeOnly || item.home;
    }).map(function (item) {
      return '<button class="entry-card ' + escapeHtml(item.style) + '" data-action="launch:' +
        escapeHtml(item.key) + '"><span>' + escapeHtml(item.name) + '</span></button>';
    }).join('');
  }

  function renderHome() {
    var cards = favorites.map(function (key) { return homeCard(byKey[key]); }).join('');
    return '<main class="page home-page"><h1>Tus <em>favoritas</em></h1><div class="cards">' +
      cards + '</div><h2 class="lower-heading">Entradas y dispositivos</h2>' +
      '<div class="entry-row">' + inputs(true) + '</div></main>';
  }

  function pagination(prefix, index, count, buttonClass) {
    var cls = buttonClass ? ' class="' + buttonClass + '"' : '';
    var previous = index > 0 ? '<button' + cls + ' data-action="' + prefix + ':prev" aria-label="Página anterior">‹</button>' : '';
    var next = index + 1 < count ? '<button' + cls + ' data-action="' + prefix + ':next" aria-label="Página siguiente">›</button>' : '';
    return previous + '<span>' + (index + 1) + ' / ' + count + '</span>' + next;
  }

  function renderCatalog() {
    var first = catalogPage * pageSize;
    var cards = config.apps.slice(first, first + pageSize).map(catalogCard).join('');
    var count = Math.max(1, Math.ceil(config.apps.length / pageSize));
    return '<main class="page catalog-page"><div class="view-heading"><h1>Aplicaciones</h1>' +
      '<div class="catalog-nav">' + pagination('catalog', catalogPage, count, 'setting-btn') +
      '</div></div><div class="library-grid">' + cards + '</div>' +
      '<h2 class="lower-heading">Entradas y dispositivos</h2><div class="entry-row">' +
      inputs(false) + '</div></main>';
  }

  function renderSettings() {
    var wallpapers = Object.keys(themes).map(function (key) {
      var selected = key === theme;
      return '<button class="wallpaper ' + key + (selected ? ' selected' : '') + '" data-action="theme:' + key +
        '" aria-pressed="' + selected + '"><span>' + themes[key] +
        '</span>' + (selected ? '<b aria-hidden="true">✓</b>' : '') + '</button>';
    }).join('');
    var shortcuts = favorites.map(function (key) {
      var item = byKey[key];
      return '<button class="pref" data-action="move:' + escapeHtml(key) + '" aria-label="Mover ' +
        escapeHtml(item.name) + '">' + badge(item) + '<span>' + escapeHtml(item.name) + '</span></button>';
    }).join('');
    return '<main class="page preferences-page"><div class="view-heading"><h1>Ajustes</h1></div>' +
      '<section class="appearance"><h2>Fondo de pantalla</h2><div class="wallpaper-picker">' + wallpapers +
      '</div></section><section class="favorites-panel"><div class="settings-heading"><div><h2>Orden de favoritas</h2>' +
      '<p>Pulsa OK sobre una app para moverla un lugar.</p></div><button class="setting-btn" data-action="reset">' +
      'Restablecer orden</button></div><div class="pref-list">' + shortcuts + '</div></section>' +
      '<button class="settings-link" data-action="edit"><span>Configurar accesos</span>' +
      '<span aria-hidden="true">›</span></button></main>';
  }

  function render(preferredAction) {
    Object.keys(themes).forEach(function (key) { stage.classList.toggle('theme-' + key, key === theme); });
    app.innerHTML = header() + pagesByName[page]() +
      '<div class="footer-hint">◀ ▶ ▲ ▼ para moverte · OK para seleccionar · Atrás para volver</div>';
    clock();
    selectFocus(preferredAction || (page === 'settings' ? 'theme:' + theme : 'launch:' + favorites[0]));
  }

  function actions() {
    return Array.prototype.slice.call((editor ? dialog : app).querySelectorAll('[data-action]'));
  }

  function updateFocus() {
    actions().forEach(function (element, index) {
      element.classList.toggle('focused', index === focusIndex);
    });
  }

  function selectFocus(action) {
    var elements = actions();
    var index = elements.findIndex(function (element) { return element.getAttribute('data-action') === action; });
    focusIndex = index >= 0 ? index : 0;
    updateFocus();
  }

  function moveFocus(x, y) {
    var elements = actions();
    var current = elements[focusIndex].getBoundingClientRect();
    var best = Infinity;
    var next = focusIndex;
    elements.forEach(function (element, index) {
      var rect = element.getBoundingClientRect();
      var dx = rect.left + rect.width / 2 - current.left - current.width / 2;
      var dy = rect.top + rect.height / 2 - current.top - current.height / 2;
      var forward = dx * x + dy * y;
      if (forward <= 3) return;
      var score = forward + 2.7 * Math.abs(x * dy - y * dx);
      if (score < best) {
        best = score;
        next = index;
      }
    });
    focusIndex = next;
    updateFocus();
  }

  function notice(message) {
    toast.textContent = message;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.style.display = 'none'; }, 4000);
  }

  function appId(item) {
    return Object.prototype.hasOwnProperty.call(destinations, item.key) ? destinations[item.key] : item.appId;
  }

  function launch(key) {
    var item = byKey[key];
    var id = appId(item);
    if (!id) {
      notice('Configura el destino en Ajustes.');
      return;
    }
    function failure(error) {
      notice('No se pudo abrir ' + item.name + '. ' + (error.errorText || error.message || 'Error de webOS.'));
    }
    try {
      if (window.webOS && window.webOS.service && window.webOS.service.request) {
        window.webOS.service.request('luna://com.webos.applicationManager', {
          method: 'launch', parameters: { id: id }, onFailure: failure
        });
      } else if (window.PalmServiceBridge) {
        var bridge = new window.PalmServiceBridge();
        bridge.onservicecallback = function (reply) {
          try {
            var result = JSON.parse(reply);
            if (result.returnValue === false) failure(result);
          } catch (error) { failure(error); }
        };
        bridge.call('luna://com.webos.applicationManager/launch', JSON.stringify({ id: id }));
      } else {
        notice(item.name + ' se abre desde un televisor webOS.');
      }
    } catch (error) { failure(error); }
  }

  function destinationsFor(shortcut) {
    var current = appId(shortcut);
    var seen = Object.create(null);
    var choices = [{ name: 'Restablecer acceso', reset: true }];
    allShortcuts.forEach(function (item) {
      if (!item.appId || seen[item.appId]) return;
      seen[item.appId] = true;
      choices.push({ id: item.appId, name: item.name + (item.appId === current ? ' · Actual' : '') });
    });
    return choices;
  }

  function renderEditor(preferredAction) {
    var options = editor.shortcut ? destinationsFor(editor.shortcut) : allShortcuts;
    var first = editor.page * pageSize;
    var buttons = options.slice(first, first + pageSize).map(function (item, index) {
      return '<button class="access-option" data-action="option:' + (first + index) + '">' +
        escapeHtml(item.name) + '</button>';
    }).join('');
    dialog.innerHTML = '<section class="dialog-box access-editor" role="dialog" aria-modal="true" aria-labelledby="access-title">' +
      '<h2 id="access-title">' + (editor.shortcut ? escapeHtml(editor.shortcut.name) : 'Configurar accesos') + '</h2>' +
      '<p>' + (editor.shortcut ? 'Elige el destino y pulsa OK para guardarlo.' : 'Elige el acceso que quieras cambiar.') + '</p>' +
      '<div class="access-grid">' + buttons + '</div><div class="access-footer">' +
      '<button data-action="back">' + (editor.shortcut ? '‹ Atrás' : 'Cerrar') + '</button>' +
      '<div class="access-pages">' + pagination('options', editor.page, Math.ceil(options.length / pageSize)) +
      '</div></div></section>';
    selectFocus(preferredAction || 'option:' + first);
  }

  function back() {
    if (!editor) {
      page = 'home';
      render();
    } else if (editor.shortcut) {
      var index = allShortcuts.indexOf(editor.shortcut);
      editor.shortcut = null;
      editor.page = Math.floor(index / pageSize);
      renderEditor('option:' + index);
    } else {
      editor = null;
      dialog.classList.add('hidden');
      app.removeAttribute('aria-hidden');
      render('edit');
    }
  }

  function activate(action) {
    var parts = action.split(':');
    var command = parts[0];
    var value = parts[1];
    if (editor) {
      if (command === 'back') {
        back();
      } else if (command === 'options') {
        editor.page += value === 'next' ? 1 : -1;
        renderEditor();
      } else if (command === 'option') {
        if (editor.shortcut) {
          var choice = destinationsFor(editor.shortcut)[Number(value)];
          if (choice.reset) delete destinations[editor.shortcut.key];
          else destinations[editor.shortcut.key] = choice.id;
          save('destinations', destinations);
          back();
          notice('Acceso guardado');
        } else {
          editor.shortcut = allShortcuts[Number(value)];
          editor.page = 0;
          renderEditor();
        }
      }
      return;
    }
    if (command === 'page') {
      page = value;
      catalogPage = 0;
      render();
    } else if (command === 'catalog') {
      catalogPage += value === 'next' ? 1 : -1;
      render(action);
    } else if (command === 'theme') {
      theme = value;
      save('theme', theme);
      render(action);
      notice('Fondo actualizado');
    } else if (command === 'move') {
      var index = favorites.indexOf(value);
      var next = (index + 1) % favorites.length;
      favorites[index] = favorites[next];
      favorites[next] = value;
      save('favorites', favorites);
      render(action);
    } else if (command === 'reset') {
      favorites = config.favorites.slice();
      save('favorites', favorites);
      render('reset');
    } else if (command === 'edit') {
      editor = { shortcut: null, page: 0 };
      dialog.classList.remove('hidden');
      app.setAttribute('aria-hidden', 'true');
      renderEditor();
    } else if (command === 'launch') {
      launch(value);
    }
  }

  document.addEventListener('click', function (event) {
    var button = event.target;
    while (button && (!button.getAttribute || !button.getAttribute('data-action'))) {
      button = button.parentNode;
    }
    var index = actions().indexOf(button);
    if (index < 0) return;
    focusIndex = index;
    updateFocus();
    activate(button.getAttribute('data-action'));
  });

  var directions = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] };
  document.addEventListener('keydown', function (event) {
    var direction = directions[event.keyCode];
    if (direction) {
      event.preventDefault();
      moveFocus(direction[0], direction[1]);
    } else if (event.keyCode === 13 || event.keyCode === 32) {
      event.preventDefault();
      if (!event.repeat) activate(actions()[focusIndex].getAttribute('data-action'));
    } else if (event.keyCode === 27 || event.keyCode === 461 || event.key === 'BrowserBack' || event.key === 'GoBack') {
      event.preventDefault();
      if (!event.repeat) back();
    }
  });

  fit();
  window.addEventListener('resize', fit);
  render();
  setInterval(clock, 30000);
}());
