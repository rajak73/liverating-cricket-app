// Plays thousands of simulated matches and checks they follow T20 rules.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
const sim = vm.runInContext(`${code}\n({ innings, match, playBall })`, vm.createContext({ document: { addEventListener() {} } }));

const matches = Array.from({ length: 2000 }, () => {
    const m = sim.match('t', 'Mumbai Indians', 'Chennai Super Kings', [sim.innings()]);
    while (!m.result) sim.playBall(m);
    return m;
});

test('every innings ends at 20 overs, all out or when the target is reached', () => {
    for (const { innings: [first, second] } of matches) {
        assert.ok(first.balls === 120 || first.wickets === 10);
        assert.ok(second.balls === 120 || second.wickets === 10 || second.runs > first.runs);
        assert.ok(second.runs <= first.runs + 6, 'the chase stops once the target is passed');
    }
});

test('results name the right winner', () => {
    for (const { innings: [first, second], result } of matches) {
        if (second.runs > first.runs) assert.match(result, /^Chennai Super Kings won by \d+ wickets?/);
        else if (second.runs < first.runs) assert.match(result, /^Mumbai Indians won by \d+ runs?$/);
        else assert.equal(result, 'Match tied');
    }
});

test('scores look like T20 cricket', () => {
    const firsts = matches.map((m) => m.innings[0]);
    const avg = (pick) => firsts.reduce((sum, inn) => sum + pick(inn), 0) / firsts.length;
    assert.ok(avg((i) => i.runs) > 130 && avg((i) => i.runs) < 180, `average first innings ${avg((i) => i.runs)}`);
    assert.ok(avg((i) => i.wickets) > 4 && avg((i) => i.wickets) < 8, `average wickets ${avg((i) => i.wickets)}`);
});
