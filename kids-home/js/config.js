/*
 * Kids Home configuration: the approved apps and games.
 *
 * This is the only file you should need to touch to add, remove or reorder tiles.
 *
 * Apps
 *   id      webOS app ID used to launch the app. IDs marked "unverified" came
 *           from community lists, not from LG. To find the real ID on your TV,
 *           open the app on the TV, then on your computer run:
 *               ares-launch --device tv --running
 *   params  Optional launch parameters (some apps accept a "contentTarget" to
 *           open a specific show or video).
 *   color   Tile background. icon is one of the pictograms in js/icons.js.
 *
 * Games
 *   url     Path to the game's HTML page, relative to index.html. Each game runs
 *           full screen in a frame. Add games/shared/kids-game.js to the page so
 *           the Back button returns to the dashboard (see docs/ADDING-GAMES.md).
 */
window.KIDS_HOME_CONFIG = {
  defaultPin: '1234',

  apps: [
    {
      key: 'youtube-kids',
      name: 'YouTube Kids',
      id: 'youtube.leanback.kids.v4', // community list (RTI, Dec 2020): unverified
      icon: 'play',
      color: '#ff4e45'
    },
    {
      key: 'disney',
      name: 'Disney+',
      id: 'com.disney.disneyplus-prod', // community list (RTI, Dec 2020): unverified
      icon: 'castle',
      color: '#1f3f9e'
    },
    {
      key: 'pbs-kids',
      name: 'PBS KIDS',
      id: 'REPLACE-WITH-PBS-KIDS-ID', // not found publicly: look it up on your TV
      icon: 'smile',
      color: '#2bb673'
    },
    {
      key: 'netflix',
      name: 'Netflix',
      id: 'netflix', // community list (RTI, Dec 2020): unverified
      icon: 'letterN',
      color: '#141414'
    },
    {
      key: 'spotify',
      name: 'Spotify',
      id: 'spotify-beehive', // community lists: unverified
      icon: 'music',
      color: '#1db954'
    }
  ],

  games: [
    {
      key: 'bubble-pop',
      name: 'Bubble Pop',
      url: 'games/bubble-pop/index.html',
      icon: 'bubbles',
      color: '#8f5bff'
    }
  ]
};
