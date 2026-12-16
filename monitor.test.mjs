import test from 'node:test';
import assert from 'node:assert/strict';
import {sample, inspect, parseExcerpt} from './monitor.mjs';
test('sample has one flagged minute with its three source rows', () => {
  const spikes = inspect(parseExcerpt(sample)).filter(bucket => bucket.flagged);
  assert.deepEqual(spikes.map(b => [b.minute,b.baseline,b.rows.length]), [[5,0,3]]);
});
test('minute gaps are counted and events sorted', () => {
  const bins = inspect(parseExcerpt('04:50 INFO end\r\n\n01:00 WARN start\n04:10 ERROR first'));
  assert.deepEqual(bins.map(b=>b.errors), [0,0,0,1]);
  assert.equal(bins.at(-1).rows[0].time,'04:10');
});
test('warmup and median resist one large previous minute', () => {
  const input = [1,8,2,4,5].flatMap((n,i)=>Array(n).fill('0'+i+':01 ERROR sample')).join('\n');
  const bins = inspect(parseExcerpt(input));
  assert.deepEqual(bins.map(b=>b.flagged), [false,false,false,false,false]);
  assert.equal(bins[3].baseline,2);
  assert.equal(bins[4].baseline,4);
});
test('line numbers, empty input, length and invalid times are validated', () => {
  for(const bad of ['60:15 INFO a','00:60 INFO b','00:00 FATAL x','00:03 ERROR']) {
    assert.throws(()=>parseExcerpt('01:00 INFO good\n'+bad), /Line 2/);
  }
  assert.throws(()=>parseExcerpt('  '), /at least one/);
  assert.throws(()=>parseExcerpt('a'.repeat(64001)), /64,001/);
});