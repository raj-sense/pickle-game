// Everything that is content rather than code: places, opponents, techniques, gear.
export const VENUES = [
  { id: 'blr', city: 'Bengaluru', country: 'India', lat: 12.97, lon: 77.59, court: 'Rain Tree Courts', blurb: 'Park courts under old rain trees. Slow, shaded, friendly.', env: 'park', t: 'morning', colors: ['#2e6f8e', '#3f8f6b', '#24505f'], amb: ['birds', 'courtside'], wind: 0, teach: 'dink' },
  { id: 'goa', city: 'Goa', country: 'India', lat: 15.55, lon: 73.75, court: 'Palm Shack Court', blurb: 'Sea breeze pushes the ball to one side. Aim for it.', env: 'beach', t: 'noon', colors: ['#d9694a', '#e8b565', '#b4533a'], amb: ['sea', 'wind'], wind: .9, teach: 'serve' },
  { id: 'bom', city: 'Mumbai', country: 'India', lat: 18.94, lon: 72.82, court: 'Seafront Court', blurb: 'Evening games beside the bay with the city lights coming on.', env: 'bay', t: 'dusk', colors: ['#28527a', '#7a3b69', '#1c3550'], amb: ['sea', 'courtside'], wind: .5, teach: 'drop' },
  { id: 'giz', city: 'Giza', country: 'Egypt', lat: 29.98, lon: 31.13, court: 'Desert Court', blurb: 'Dry heat and long shadows. The ball flies.', env: 'desert', t: 'gold', colors: ['#2f7d86', '#c98a4b', '#8f6a3f'], amb: ['wind'], wind: -.7, teach: 'drive' },
  { id: 'san', city: 'Santorini', country: 'Greece', lat: 36.46, lon: 25.38, court: 'Caldera Terrace', blurb: 'A cliff-top terrace. Miss long and the ball swims home.', env: 'island', t: 'noon', colors: ['#2a62a8', '#d8b98a', '#5f7f93'], amb: ['sea', 'bells'], wind: 1.1, teach: 'lob' },
  { id: 'lon', city: 'London', country: 'United Kingdom', lat: 51.5, lon: -.15, court: 'Garden Square', blurb: 'Brick terraces, plane trees, polite applause.', env: 'square', t: 'overcast', colors: ['#3b7a57', '#2c5f86', '#31523f'], amb: ['birds', 'courtside'], wind: .3, teach: 'reset' },
  { id: 'zer', city: 'Zermatt', country: 'Switzerland', lat: 46.02, lon: 7.75, court: 'Glacier Meadow', blurb: 'Thin air at 1,600 metres. Lobs carry further than you think.', env: 'alps', t: 'morning', colors: ['#b8433c', '#5c7f8a', '#4c6a52'], amb: ['wind', 'bells'], wind: .6, teach: 'smash' },
  { id: 'syd', city: 'Sydney', country: 'Australia', lat: -33.86, lon: 151.21, court: 'Harbour Point', blurb: 'Bright, breezy, and everyone here hits hard.', env: 'harbour', t: 'noon', colors: ['#1f7a8c', '#f0a35e', '#28596b'], amb: ['sea', 'birds'], wind: -.8, teach: 'hands' },
  { id: 'tyo', city: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.75, court: 'Shrine Lane Court', blurb: 'Cherry blossom and the quietest hands on tour.', env: 'shrine', t: 'morning', colors: ['#34618f', '#c9566b', '#40515e'], amb: ['birds'], wind: 0, teach: 'atp' },
  { id: 'rio', city: 'Rio de Janeiro', country: 'Brazil', lat: -22.95, lon: -43.17, court: 'Praia Vermelha', blurb: 'A loud crowd and players who leave the ground.', env: 'rio', t: 'gold', colors: ['#1f8a70', '#f2c14e', '#2b5f7a'], amb: ['sea', 'courtside'], wind: .7, teach: 'erne' },
  { id: 'bai', city: 'Bainbridge Island', country: 'USA', lat: 47.63, lon: -122.52, court: 'The First Court', blurb: 'Where pickleball was invented in 1965. Tall firs, cold water.', env: 'fir', t: 'overcast', colors: ['#3e6b48', '#7a8f5a', '#3f5145'], amb: ['birds', 'wind'], wind: .2, teach: 'foot' },
  { id: 'nyc', city: 'New York', country: 'USA', lat: 40.75, lon: -73.98, court: 'Rooftop Finals', blurb: 'Night, floodlights, forty storeys up. The world final.', env: 'rooftop', t: 'night', colors: ['#23528c', '#c2443c', '#2b3642'], amb: ['courtside'], wind: .4, teach: null },
];

// Drill geometry: where you stand, where the feed comes from and lands, and the zone that counts (|z| min,max, |x| min,max).
export const TECH = {
  serve: { name: 'Deep serve', skill: 'serve', key: 'drive', line: 'Push opponents behind their baseline before the rally starts.',
    how: ['Hold a shot key to fill the power bar, release inside the bright band.', 'Aim with left and right while you hold.', 'The ball must clear the kitchen line and land in the diagonal box.'], yt: ['AVVU-9iJzfE', 'A step-by-step upgrade to your serve', 'PlayPickleball.com'],
    drill: { serve: true, at: [1.1, 7], from: [0, -7.2], to: [0, 0], vary: 0, zones: [4.7, 6.75] } },
  drive: { name: 'Drive', skill: 'drive', key: 'drive', line: 'Low, heavy pace with topspin that dips at the opponent’s feet.',
    how: ['Start holding early: charge adds pace.', 'Release as the ring closes on the ball.', 'Best against a ball that sits up near waist height.'], yt: ['WeP3U8xtB9g', 'How to Hit DRIVES Like a 5.0+ in Pickleball', 'Pickleball Journey'],
    drill: { at: [0, 6.8], from: [0, -5.5], to: [.4, 4.6], vary: .9, T: 1.05, zones: [4.2, 6.75], want: ['drive'] } },
  drop: { name: 'Third-shot drop', skill: 'drop', key: 'soft', line: 'A soft arc from the baseline into the kitchen that lets you walk to the net.',
    how: ['Use the soft shot from the back of the court.', 'Let the ball come down before contact; do not rush.', 'Peak on your side of the net so it is already falling when it crosses.'], yt: ['Bz2wXIKHXcs', 'How to Hit a 3rd Shot Drop in Pickleball', 'ThatPickleballGuy, Kyle Koszuta'],
    drill: { at: [0, 7], from: [0, -5], to: [.3, 5], vary: .9, T: 1.1, zones: [0, 2.45], want: ['drop', 'reset'] } },
  dink: { name: 'Dink', skill: 'dink', key: 'soft', line: 'The patient shot. Low over the net, dying in the kitchen.',
    how: ['Stand at the kitchen line and use the soft shot.', 'Aim wide to drag opponents off the court.', 'A dink that floats above the tape will be attacked.'], yt: ['ZPRDhHFT8RQ', '7 Reasons Your Dinks Keep Popping Up', 'Coach Jess, Athena Pickleball'],
    drill: { at: [0, 2.6], from: [0, -2.5], to: [.2, 1.5], vary: 1.1, T: .8, clr: .1, zones: [0, 2.2], want: ['dink', 'reset'] } },
  reset: { name: 'Reset', skill: 'reset', key: 'soft', line: 'Take the pace off a hard ball and drop it back in the kitchen.',
    how: ['Use the soft shot against anything fast.', 'Loose grip, no backswing: tap early rather than charging.', 'Stay low and let the paddle absorb it.'], yt: ['DvJBLZ2mavk', 'We TRANSFORMED His Reset Shot in Just 30 Minutes', 'PrimeTime Pickleball'],
    drill: { at: [0, 3.9], from: [0, -3], to: [0, 5.4], vary: .7, speed: 11.5, clr: .1, zones: [0, 2.5], want: ['reset', 'dink', 'drop'] } },
  hands: { name: 'Speed-up', skill: 'hands', key: 'attack', line: 'Turn a dink rally into a firefight before they are ready.',
    how: ['Use the attack shot on a ball above the net tape.', 'Aim at the hip or shoulder, not the open court.', 'Keep the paddle up afterwards: it comes back fast.'], yt: ['JV0rGW5_qIc', '4.5 Learns Pro Level Forehand Flick in 6 Minutes', 'ThatPickleballGuy, Kyle Koszuta'],
    drill: { at: [0, 2.7], from: [0, -2.6], to: [0, 3.6], vary: .5, T: .85, clr: .45, zones: [2.4, 6.75], want: ['speedup', 'smash'] } },
  lob: { name: 'Lob', skill: 'lob', key: 'lob', line: 'Over their heads when both opponents are leaning on the kitchen line.',
    how: ['Use the lob key; charge for height.', 'Disguise it: hit it from the same place you dink.', 'Mind the wind, it moves lobs most of all.'], yt: ['RJKaNGOJTwY', 'Four shots to add at 3.5: block, lob, two-hander, drive then drop', 'PaddleBoss Pickleball Training'],
    drill: { at: [0, 2.7], from: [0, -2.6], to: [0, 1.7], vary: .7, T: .85, clr: .12, zones: [4.3, 6.75], want: ['lob'] } },
  smash: { name: 'Overhead smash', skill: 'smash', key: 'attack', line: 'Finish the high ball. Contact in front, at full reach.',
    how: ['Move back first, then hit moving forward.', 'Use attack or drive on any ball above your head.', 'Angle beats power: pull it off the side of the court.'], yt: ['B4WY45niCYw', 'Solo wall drills: overheads, volleys, drives', 'Shea Underwood, Pickleball'],
    drill: { at: [0, 3.4], from: [0, -5], to: [0, 5.0], vary: .5, T: 1.7, clr: 1.6, zones: [2.4, 6.75], want: ['smash'] } },
  foot: { name: 'Split step', skill: 'foot', key: 'drive', line: 'Get there early and arrive balanced. Everything else gets easier.',
    how: ['Run with the movement keys, and stop before you hit.', 'Return to the middle after every shot.', 'Less stretch at contact means fewer errors.'], yt: ['eCIM588deGk', 'When and how to split step', 'Walker Sisters Pickleball'],
    drill: { at: [0, 6.4], from: [0, -5.8], to: [0, 4.7], vary: 2.4, T: 1.15, zones: [2.2, 6.75], want: ['drive', 'drop', 'lob', 'speedup', 'dink', 'reset'] } },
  atp: { name: 'Around the post', skill: 'tricks', key: 'special', line: 'When a wide dink pulls you off court, go around the net, not over it.',
    how: ['Wait for a ball that bounces and keeps travelling wide.', 'When ATP appears, press the special key.', 'It is legal below net height, because the ball never crosses the net.'], yt: ['d6ZYZ2fErsA', 'How to Hit the Around the Post in Pickleball (And When to Use It)', 'Coach Sammy'],
    drill: { at: [2.1, 2.9], from: [-2.2, -1.7], to: [2.7, 1.25], vary: .12, T: .55, clr: .05, zones: [0, 6.75], want: ['atp'] } },
  erne: { name: 'Erne', skill: 'tricks', key: 'special', line: 'Jump past the corner of the kitchen and volley right at the net.',
    how: ['Watch for a dink drifting along your sideline.', 'When ERNE appears, press the special key.', 'You land outside the court, so it is not a kitchen fault.'], yt: ['TjlDRULc0pU', '3 Ways To Hit A Legal Erne In Pickleball', 'PrimeTime Pickleball'],
    drill: { at: [1.9, 2.6], from: [2.2, -2.7], to: [2.6, 2.05], vary: .08, T: 1.05, clr: .5, zones: [0, 6.75], want: ['erne'] } },
};
export const SKILL_NAMES = { serve: 'Serve', drive: 'Drive', drop: 'Drop', dink: 'Dink', reset: 'Reset', hands: 'Hands', lob: 'Lob', smash: 'Overhead', foot: 'Footwork', tricks: 'Trick shots' };
export const SHOT_NAMES = { serve: 'Serve', drive: 'Drive', drop: 'Drop', dink: 'Dink', reset: 'Reset', lob: 'Lob', speedup: 'Speed-up', smash: 'Smash', erne: 'Erne', atp: 'Around the post' };
export const SHOT_SKILL = { serve: 'serve', drive: 'drive', drop: 'drop', dink: 'dink', reset: 'reset', lob: 'lob', speedup: 'hands', smash: 'smash', erne: 'tricks', atp: 'tricks' };

const S = { banger: { aggr: .95, soft: .15, lob: .05 }, dinker: { aggr: .2, soft: .95, lob: .1 }, lobber: { aggr: .35, soft: .6, lob: .8 }, allround: { aggr: .55, soft: .6, lob: .15 }, poacher: { aggr: .8, soft: .5, lob: .1 } };
export const STYLE_TEXT = { banger: 'Hits everything hard', dinker: 'Will dink all day', lobber: 'Loves the lob', allround: 'No weakness', poacher: 'Hunts the net' };
// [name, style, skin 0-5, hair colour, long hair, shirt]
const O = {
  blr: [['Kavya Rao', 'allround', 3, 0, 1, '#d1495b'], ['Arjun Shetty', 'banger', 4, 0, 0, '#edae49'], ['Meera Iyer', 'dinker', 3, 0, 1, '#6a4c93'], ['Coach Nair', 'allround', 4, 4, 0, '#1b4965']],
  goa: [['Joao Fernandes', 'lobber', 3, 0, 0, '#ff6b6b'], ['Tara Naik', 'banger', 3, 0, 1, '#118ab2'], ['Neil Pinto', 'allround', 2, 1, 0, '#06a77d'], ['Rhea DSouza', 'dinker', 3, 0, 1, '#ffb703']],
  bom: [['Zoya Khan', 'poacher', 2, 0, 1, '#ef476f'], ['Kabir Mehta', 'banger', 3, 0, 0, '#0b7285'], ['Isha Patil', 'dinker', 4, 0, 1, '#f77f00'], ['Farhan Contractor', 'allround', 2, 0, 0, '#5f0f40']],
  giz: [['Omar Hegazy', 'banger', 3, 0, 0, '#bc6c25'], ['Laila Farid', 'allround', 2, 0, 1, '#2a9d8f'], ['Youssef Amin', 'lobber', 3, 0, 0, '#e76f51'], ['Nour Saleh', 'dinker', 2, 1, 1, '#264653']],
  san: [['Eleni Vasil', 'lobber', 1, 1, 1, '#1d70b8'], ['Nikos Laskaris', 'banger', 2, 0, 0, '#f4f4f4'], ['Daphne Kostas', 'dinker', 1, 2, 1, '#ffc857'], ['Andreas Melas', 'allround', 2, 0, 0, '#0a9396']],
  lon: [['Imogen Clarke', 'dinker', 0, 2, 1, '#9b2226'], ['Dev Okafor', 'poacher', 5, 0, 0, '#ee9b00'], ['Harriet Boyle', 'allround', 0, 3, 1, '#386641'], ['Tom Ashdown', 'dinker', 0, 1, 0, '#003049']],
  zer: [['Lukas Imhof', 'allround', 0, 2, 0, '#d62828'], ['Sofie Brunner', 'lobber', 0, 2, 1, '#457b9d'], ['Matteo Rossi', 'banger', 1, 0, 0, '#588157'], ['Annika Frei', 'allround', 0, 2, 1, '#f1faee']],
  syd: [['Lachie Doyle', 'banger', 1, 2, 0, '#00a896'], ['Mia Nguyen', 'poacher', 1, 0, 1, '#ffbf69'], ['Cooper Hale', 'banger', 0, 3, 0, '#2ec4b6'], ['Talia Brooks', 'allround', 1, 1, 1, '#e71d36']],
  tyo: [['Haruka Mori', 'dinker', 1, 0, 1, '#ff8fa3'], ['Ren Takeda', 'allround', 1, 0, 0, '#22223b'], ['Aoi Sakamoto', 'poacher', 1, 0, 1, '#4cc9f0'], ['Kenji Arai', 'dinker', 1, 0, 0, '#f8f9fa']],
  rio: [['Bruna Teixeira', 'poacher', 4, 0, 1, '#ffd60a'], ['Thiago Moraes', 'banger', 4, 0, 0, '#2b9348'], ['Luana Prado', 'allround', 3, 1, 1, '#0077b6'], ['Caio Barreto', 'poacher', 5, 0, 0, '#d00000']],
  bai: [['Walt Hendricks', 'dinker', 0, 4, 0, '#6b705c'], ['June Barrow', 'lobber', 0, 4, 1, '#b56576'], ['Marcus Lyle', 'allround', 5, 0, 0, '#3a5a40'], ['Sky Whitman', 'allround', 1, 1, 1, '#ddb892']],
  nyc: [['Dante Cole', 'banger', 5, 0, 0, '#e63946'], ['Priya Raman', 'poacher', 4, 0, 1, '#48cae4'], ['Viktor Hale', 'allround', 0, 1, 0, '#f1f1f1'], ['Ines Duarte', 'allround', 2, 0, 1, '#ffb700']],
};
export const mkOpp = (vid, i, level) => { const o = O[vid][i % 4]; return { name: o[0], styleName: o[1], style: S[o[1]], look: { skin: o[2], hair: o[3], long: !!o[4], shirt: o[5], shorts: i % 2 ? '#1c2430' : '#f3f3ef' }, level }; };

// Five matches and a lesson per stop, then a four-round world final. Levels rise with the tour.
export const EVENTS = VENUES.flatMap((v, k) => {
  const L = [5, 11, 17, 24][k] ?? 6 + k * 6, e = (type, name, o) => ({ id: v.id + '-' + type, venue: v.id, name, type, ...o });
  const a = [
    e('open', 'Opening round', { mode: 'singles', target: 7, opp: [0], lv: L }),
    e('quarter', 'Second round', { mode: 'singles', target: 11, opp: [1], lv: L + 2 }),
    e('dbl', 'Doubles night', { mode: 'doubles', target: 11, opp: [1, 2], lv: L + 1, partner: 3 }),
    e('semi', 'Semi-final', { mode: 'singles', target: 11, opp: [2], lv: L + 4 }),
    e('final', k === 11 ? 'World quarter-final' : v.city + ' final', { mode: 'singles', target: 15, opp: [3], lv: L + 8 }),
  ];
  if (v.teach) a.unshift(e('lesson', TECH[v.teach].name + ' lesson', { mode: 'drill', tech: v.teach }));
  if (k === 11) a.push(e('wsemi', 'World semi-final', { mode: 'singles', target: 11, opp: [0], lv: 94 }), e('wdbl', 'World doubles final', { mode: 'doubles', target: 11, opp: [0, 1], lv: 95, partner: 3 }), e('wfinal', 'World championship final', { mode: 'singles', target: 21, opp: [2], lv: 98 }));
  return a;
});
// shape: std, long (reach and pace), wide (forgiving). art: how the face is painted.
export const PADDLES = [
  { id: 'wood', name: 'Club Ply', color: '#b98a54', c2: '#7c5830', art: 'wood', shape: 'std', need: 0, gear: {}, note: 'The loaner from the front desk.' },
  { id: 'soft', name: 'Featherline 16', color: '#1f8f83', c2: '#bfeee6', art: 'fade', shape: 'wide', need: 0, gear: { dink: .05, drop: .05, reset: .05 }, note: 'Thick 16 mm core. Softer at the kitchen.' },
  { id: 'pace', name: 'Voltage 13', color: '#c9202b', c2: '#ffd23f', art: 'bolt', shape: 'std', need: 0, gear: { power: .06, drive: .04, smash: .04, reset: -.02 }, note: 'Thin 13 mm core. More pace, less forgiveness.' },
  { id: 'spin', name: 'Gritcloth', color: '#2b2d31', c2: '#53575e', art: 'carbon', shape: 'std', need: 1, gear: { drive: .06, serve: .06, hands: .04 }, note: 'Raw carbon face that bites the ball.' },
  { id: 'reach', name: 'Longbow', color: '#1e4fa3', c2: '#f7f5ec', art: 'stripe', shape: 'long', need: 2, gear: { smash: .07, drive: .05, tricks: .05, hands: -.02 }, note: 'Elongated blade for reach on Ernes and smashes.' },
  { id: 'quick', name: 'Swift Aero', color: '#3a86ff', c2: '#0b1f4a', art: 'fade', shape: 'wide', need: 3, gear: { hands: .08, foot: .03, reset: .05 }, note: 'Light head for fast hands.' },
  { id: 'monsoon', name: 'Monsoon', color: '#0f6e6e', c2: '#f2a541', art: 'wave', shape: 'std', need: 4, gear: { drop: .07, dink: .06, lob: .07 }, note: 'Made for touch in the wind.' },
  { id: 'hammer', name: 'Thermo Hammer', color: '#16181c', c2: '#ff5a3c', art: 'bolt', shape: 'long', need: 6, gear: { power: .1, smash: .08, drive: .07, dink: -.02 }, note: 'Foam-edged and loud. Put balls away.' },
  { id: 'kevlar', name: 'Aramid Pro', color: '#c9a227', c2: '#5c4a10', art: 'carbon', shape: 'std', need: 8, gear: { serve: .07, drive: .06, drop: .06, hands: .06 }, note: 'Woven aramid face. Good at everything.' },
  { id: 'tour', name: 'Pickle Pro', color: '#ff5a3c', c2: '#0e5564', art: 'kitchen', shape: 'long', need: 11, gear: { power: .06, dink: .07, drop: .07, hands: .07, reset: .06, tricks: .1 }, note: 'What the champions carry.' },
];
export const SHOES = [
  { id: 'club', name: 'Club trainers', need: 0, gear: {}, note: 'They have laces.' },
  { id: 'grip', name: 'Court Grip', need: 1, gear: { foot: .05 }, note: 'Herringbone sole. Quicker first step.' },
  { id: 'glide', name: 'Glide Low', need: 3, gear: { foot: .07, reset: .03 }, note: 'Low to the ground, steady under pressure.' },
  { id: 'spring', name: 'Spring Plate', need: 6, gear: { foot: .09, tricks: .05, smash: .03 }, note: 'Carbon plate for the jump to an Erne.' },
  { id: 'elite', name: 'Tour Elite', need: 9, gear: { foot: .13, hands: .03 }, note: 'The fastest shoes on tour.' },
];
export const BALLC = { yellow: ['#e2f23a', '#5d6a12', 'Optic yellow'], orange: ['#ff8a2a', '#7a3208', 'Orange'], pink: ['#ff5fa8', '#7c1448', 'Pink'], lime: ['#8df06a', '#20601a', 'Lime'], white: ['#ffffff', '#6d7579', 'White'] };
export const SLANG = { in: 'Indian', us: 'American', uk: 'British', au: 'Australian', br: 'Brazilian', jp: 'Japanese', eu: 'French', me: 'Yalla' };
export const VSLANG = { blr: 'in', goa: 'in', bom: 'in', giz: 'me', san: 'me', lon: 'uk', zer: 'eu', syd: 'au', tyo: 'jp', rio: 'br', bai: 'us', nyc: 'us' };
export const CREDITS = [
  ['Paddle hits, soft hits and bounces', 'Cut from “PickleBall.m4a”, two live games in Minnesota, by fkunze', 'https://freesound.org/people/fkunze/sounds/547092/', 'CC0'],
  ['Courtside', '“Ambience, urban, city, park, sports, pickleball” by Oldome', 'https://freesound.org/s/856310/', 'CC0'],
  ['Crowd murmur', '“Generic Exterior Walla” by brunoboselli', 'https://freesound.org/s/634880/', 'CC0'],
  ['Oohs and aahs', '“Crowd Ooohs and Ahhhs in Excitement” by noah0189', 'https://freesound.org/s/264499/', 'CC0'],
  ['Cheers', '“S12-01 Crowd reactions”; “Crowd cheer” by BeeProductive', 'https://freesound.org/s/675056/', 'CC0'],
  ['Stadium roar', '“MLB Crowd Cheer” by tylermyers1992', 'https://freesound.org/s/649156/', 'CC0'],
  ['Smash weight', '“Padel” by Luisa_Sanchez', 'https://freesound.org/s/813413/', 'CC0'],
  ['Shoe squeaks', '“Sticky Squeaky Shoes” by RICHERlandTV', 'https://freesound.org/s/700724/', 'CC0'],
  ['Applause', '“Polite Clapping with no Yelling” by dianadesim', 'https://freesound.org/people/dianadesim/sounds/130330/', 'CC0'],
  ['Applause, small crowd', '“Small Crowd Clapping 2” by snakebarney', 'https://freesound.org/people/snakebarney/sounds/138114/', 'CC0'],
  ['Birdsong', '“general birdsong” by keweldog', 'https://freesound.org/people/keweldog/sounds/223127/', 'CC0'],
  ['Sea', '“sea waves atmo” by monotraum', 'https://freesound.org/people/monotraum/sounds/208810/', 'CC0'],
  ['Night insects', '“Soft, Chilled Crickets Field Recording” by rayjensen', 'https://freesound.org/people/rayjensen/sounds/202749/', 'CC0'],
  ['Wind', '“111224_04 wind” by toiletrolltube, “winter wind 01a” by klangfabrik', 'https://freesound.org/people/toiletrolltube/sounds/179496/', 'CC0'],
  ['Bells', '“Church bells” by Ohrwurm', 'https://freesound.org/people/Ohrwurm/sounds/87936/', 'CC0'],
  ['Footsteps', '“Walking on pavement” by JohnsonBrandEditing', 'https://freesound.org/people/JohnsonBrandEditing/sounds/244310/', 'CC0'],
  ['Grunts', 'Recordings by ale-batec, salemaudio, Reitanna, BranndyBottle, Keskaowl and egomassive', 'https://freesound.org/people/ale-batec/sounds/511023/', 'CC0'],
  ['Announcer', 'Generated with ElevenLabs', 'https://elevenlabs.io', 'ElevenLabs free plan, non-commercial'],
  ['Slang voices', 'Generated with Qwen3-TTS', 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', 'Apache 2.0'],
  ['Referee voice', 'Generated with Kokoro-82M', 'https://github.com/hexgrad/kokoro', 'Apache 2.0'],
  ['Leaves and fir branches', 'Scanned plants from Poly Haven', 'https://polyhaven.com/models', 'CC0'],
  ['Building fronts', 'ambientCG', 'https://ambientcg.com', 'CC0'],
  ['Skies, grass, wood, stone and sand', 'Poly Haven', 'https://polyhaven.com', 'CC0'],
  ['Ball flight', 'Drag figures from Tennis Warehouse University, C. Lindsey, 2025', 'https://twu.tennis-warehouse.com/learning_center/pickleball/pickleball_aerodynamics.php', ''],
  ['Coastlines', 'Natural Earth, via world-atlas', 'https://www.naturalearthdata.com/', 'Public domain'],
];
