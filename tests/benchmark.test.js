'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {benchmark, project, countdown} = require('../site/benchmark.js');

test('Figure 10 reproduces METR’s approximate doubling period and crossing month', () => {
  const {interval, target} = project(benchmark);
  assert.equal(Math.round(interval / 86400000), 110);
  assert.equal(new Date(target).toISOString().slice(0,7), '2027-07');
  assert.equal(benchmark.observations.length, 12);
  assert.equal(benchmark.limitMinutes, 200 * 60);
});

test('the measured pace moves the projection, with no fixed target date', () => {
  const {target} = project(benchmark);
  assert.ok(project({...benchmark, toMinutes: 2000}).target < target);
  assert.ok(project({...benchmark, toMinutes: 1200}).target > target);
  assert.throws(() => project({...benchmark, toMinutes: benchmark.limitMinutes}));
  assert.throws(() => project({...benchmark, to: benchmark.from}));
});

test('the countdown stops at zero and rounds partial seconds up', () => {
  const {target} = project(benchmark);
  assert.deepEqual(countdown(target, target - 90061000), ['01','01','01','01']);
  assert.deepEqual(countdown(target, target - 1), ['00','00','00','01']);
  assert.deepEqual(countdown(target, target + 5000), ['00','00','00','00']);
});
