// The three festival nights. Each level repaints the same harbor in a new
// palette, hides more differences, and gives a little more time to find them.
// A difference id names both the prop that changes (see scene-layout.js) and
// the flag the painter checks when drawing the twin picture.

import { PROPS } from './scene-layout.js';

function diff(id, label) {
  const prop = PROPS[id];
  return { id, label, x: prop.x, y: prop.y, r: prop.r };
}

export const LEVELS = [
  {
    name: 'Lantern Harbor',
    subtitle: 'Dusk over the water — five things are not as they were.',
    seconds: 120,
    hints: 3,
    seed: 1103,
    fireworks: false,
    palette: {
      skyTop: '#26245c', skyMid: '#6d3468', skyGlow: '#e2703a',
      mountainFar: '#3c2a5e', mountainNear: '#2c1e4a',
      waterTop: '#27335f', waterDeep: '#141c3d',
      quay: '#4a2f3f', quayEdge: '#6b4453',
      stallWall: '#5a3049', stallWood: '#7a4a3a', counter: '#8a5a40',
      awnings: [['#c93b4a', '#f2d8a7'], ['#1f7a72', '#f2d8a7'], ['#d98a2b', '#7a2e4f']],
      lantern: ['#e2483d', '#f29b38', '#e8c547', '#d94f70'],
      roof: '#241a3e', windowLit: '#ffd98a',
    },
    differences: [
      diff('lanternTeal', 'A lantern changed colour'),
      diff('catOnRoof', 'The roof cat slipped away'),
      diff('signGlyph', 'The stall sign was repainted'),
      diff('boatFlag', 'The boat flies a different flag'),
      diff('duck', 'A duck paddled off'),
    ],
  },
  {
    name: 'Night Market Row',
    subtitle: 'The market is in full swing — seven differences hide in the crowd.',
    seconds: 150,
    hints: 3,
    seed: 2717,
    fireworks: false,
    palette: {
      skyTop: '#0a2438', skyMid: '#11495c', skyGlow: '#c95d63',
      mountainFar: '#123a4a', mountainNear: '#0c2a38',
      waterTop: '#10394e', waterDeep: '#081e30',
      quay: '#2f3a4a', quayEdge: '#47586b',
      stallWall: '#274b57', stallWood: '#6b4a35', counter: '#7d5a3d',
      awnings: [['#b83a6e', '#f2e3c1'], ['#1e8a5a', '#f2e3c1'], ['#e06a2b', '#274b57']],
      lantern: ['#f29b38', '#e2483d', '#3ec6b8', '#e8c547'],
      roof: '#0a1f2e', windowLit: '#ffe3a1',
    },
    differences: [
      diff('moonCrater', 'New craters on the moon'),
      diff('lanternGone', 'A lantern went missing'),
      diff('pagodaWindow', 'A pagoda window went dark'),
      diff('awningStripe', 'An awning stripe changed'),
      diff('balloonColour', 'The balloon changed colour'),
      diff('umbrella', 'A different umbrella'),
      diff('crateStamp', 'The crate lost its stamp'),
    ],
  },
  {
    name: 'Moon Pagoda Festival',
    subtitle: 'Fireworks over the pagoda — nine differences, the hardest night.',
    seconds: 180,
    hints: 3,
    seed: 4241,
    fireworks: true,
    palette: {
      skyTop: '#10062c', skyMid: '#2e1656', skyGlow: '#8a4b8f',
      mountainFar: '#2a1850', mountainNear: '#1d0f3d',
      waterTop: '#221550', waterDeep: '#0f0830',
      quay: '#3a2750', quayEdge: '#553a70',
      stallWall: '#3d2457', stallWood: '#7a4a3a', counter: '#8a5a40',
      awnings: [['#7a2e8f', '#f2d8a7'], ['#c93b4a', '#f2d8a7'], ['#1f5a8a', '#e8c547']],
      lantern: ['#e8c547', '#e2483d', '#f29b38', '#d94f70'],
      roof: '#170b33', windowLit: '#ffd98a',
    },
    differences: [
      diff('brightStar', 'A new star appeared'),
      diff('lanternTeal', 'A lantern changed colour'),
      diff('pagodaWindow', 'A pagoda window went dark'),
      diff('buntingFlag', 'A bunting flag vanished'),
      diff('catOnRoof', 'The roof cat slipped away'),
      diff('signGlyph', 'The stall sign was repainted'),
      diff('balloonColour', 'The balloon changed colour'),
      diff('fruitPile', 'The fruit pile changed'),
      diff('duck', 'A duck paddled off'),
    ],
  },
];
