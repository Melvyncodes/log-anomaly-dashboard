// Each excerpt covers one hour. Times are UTC minutes and seconds.
export const sample = [
  '00:02 INFO queue ready', '01:08 ERROR receipt delayed', '02:10 INFO receipt saved',
  '03:09 INFO queue ready', '04:12 INFO receipt saved', '05:10 ERROR receipt delayed',
  '05:18 ERROR receipt delayed', '05:24 ERROR retry limit reached', '06:01 INFO queue ready',
  '07:03 WARN slow response'
].join('\n');

export function parseExcerpt(text) {
  if (text.length > 64000) throw Error('Keep the excerpt under 64,001 characters.');
  const events = [];
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const match = /^([0-5]\d):([0-5]\d)\s+(INFO|WARN|ERROR)\s+(.+)$/.exec(line.trim());
    if (!match) throw Error('Line ' + (index + 1) + ' needs MM:SS LEVEL message.');
    const [, minute, second, level, message] = match;
    events.push({minute:Number(minute), time:minute + ':' + second, level, message});
  }
  if (!events.length) throw Error('Enter at least one event.');
  return events.sort((a,b) => a.time.localeCompare(b.time));
}

export function inspect(events) {
  const buckets = [];
  for (let minute = events[0].minute; minute <= events.at(-1).minute; minute++) {
    const rows = events.filter(event => event.minute === minute);
    const errors = rows.filter(row => row.level === 'ERROR').length;
    const history = buckets.slice(-3).map(bucket => bucket.errors).sort((a,b) => a-b);
    const baseline = history.length === 3 ? history[1] : null;
    buckets.push({minute, rows, errors, baseline, flagged:baseline !== null && errors >= baseline + 3});
  }
  return buckets;
}