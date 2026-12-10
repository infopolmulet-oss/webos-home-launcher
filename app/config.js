/* Identificadores orientativos. La disponibilidad depende del televisor y la región. */
window.TV_HOME_CONFIG = {
  favorites: ['youtube', 'netflix', 'prime', 'spotify', 'live'],
  apps: [
    { key: 'youtube', name: 'YouTube', appId: 'youtube.leanback.v4', mark: '▶' },
    { key: 'netflix', name: 'Netflix', appId: 'netflix', mark: 'N' },
    { key: 'prime', name: 'Prime Video', appId: 'amazon', mark: 'PV' },
    { key: 'spotify', name: 'Spotify', appId: 'spotify-beehive', mark: 'S' },
    { key: 'live', name: 'TV en directo', appId: 'com.webos.app.livetv', mark: 'TV', style: 'tv' },
    { key: 'disney', name: 'Disney+', appId: 'com.disney.disneyplus-prod', mark: 'D+' },
    { key: 'apple', name: 'Apple TV', appId: 'com.apple.appletv', mark: 'AT' },
    { key: 'browser', name: 'Navegador', appId: 'com.webos.app.browser', mark: '◎' },
    { key: 'photos', name: 'Fotos y vídeos', appId: 'com.webos.app.photovideo', mark: 'FV' },
    { key: 'music', name: 'Música', appId: 'com.webos.app.music', mark: '♫' },
    { key: 'guide', name: 'Guía de TV', appId: 'com.webos.app.livemenu', mark: 'GT' },
    { key: 'store', name: 'LG Apps', appId: 'com.webos.app.discovery', mark: 'LG' }
  ],
  inputs: [
    { key: 'hdmi-1', name: 'HDMI 1', appId: 'com.webos.app.hdmi1', style: 'connector', home: true },
    { key: 'hdmi-2', name: 'HDMI 2', appId: 'com.webos.app.hdmi2', style: 'connector', home: true },
    { key: 'hdmi-3', name: 'HDMI 3', appId: 'com.webos.app.hdmi3', style: 'connector' },
    { key: 'hdmi-4', name: 'HDMI 4', appId: 'com.webos.app.hdmi4', style: 'connector' },
    { key: 'usb', name: 'USB', appId: 'com.webos.app.photovideo', style: 'usb', home: true },
    { key: 'screen-share', name: 'Compartir pantalla', appId: 'com.webos.app.miracast', style: 'share', home: true }
  ],
  weather: null
};
