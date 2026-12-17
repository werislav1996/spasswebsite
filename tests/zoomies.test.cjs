const test = require('node:test');
for (const file of ['physics', 'levels', 'lab', 'race', 'progress']) require('../zoomies/' + file + '.js');
require('./zoomies-route.js');
require('./zoomies-checks.js');
test('ZOOMIES physics, routes, every campaign prize and all modes', () => console.log(Zoomies.checks()));
