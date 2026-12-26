import {sample, parseExcerpt, inspect} from './monitor.mjs';
const byId = id => document.getElementById(id);
const label = minute => String(minute).padStart(2, '0');
let buckets = [];

function selectMinute(index) {
  const bucket = buckets[index];
  [...byId('timeline').children].forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
  byId('detail').textContent = 'Minute ' + label(bucket.minute);
  const comparison = bucket.baseline === null ? 'Gathering three minutes of history.' : 'Previous median ' + bucket.baseline + '. Flag threshold ' + (bucket.baseline + 3) + '.';
  byId('rule').textContent = bucket.errors + ' errors. ' + comparison;
  byId('lines').textContent = bucket.rows.map(row => row.time + '  ' + row.level + '  ' + row.message).join('\n') || 'No recorded events.';
}

function analyze() {
  try {
    buckets = inspect(parseExcerpt(byId('excerpt').value));
  } catch (error) {
    byId('notice').textContent = error.message;
    byId('results').hidden = true;
    return;
  }
  byId('results').hidden = false;
  const flagged = buckets.filter(bucket => bucket.flagged);
  byId('notice').textContent = flagged.length + ' flagged / ' + buckets.length + ' minutes';
  const peak = Math.max(1, ...buckets.map(bucket => bucket.errors));
  byId('timeline').replaceChildren(...buckets.map((bucket,index) => {
    const button = document.createElement('button');
    button.className = bucket.flagged ? 'spike' : '';
    button.setAttribute('aria-label', 'Minute ' + label(bucket.minute) + ', ' + bucket.errors + ' errors' + (bucket.flagged ? ', flagged' : ''));
    const bar = document.createElement('i');
    bar.style.height = (3 + 55 * bucket.errors / peak) + 'px';
    button.append(bar, (bucket.flagged ? '▲ ' : '') + label(bucket.minute));
    button.onclick = () => selectMinute(index);
    return button;
  }));
  selectMinute(Math.max(0, buckets.findIndex(bucket => bucket.flagged)));
}

byId('excerpt').value = sample;
byId('analyze').onclick = analyze;
byId('restore').onclick = () => { byId('excerpt').value = sample; analyze(); };
analyze();
byId('timeline').addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 const buttons=Array.from(byId('timeline').children);
 const current=buttons.indexOf(event.target);
 if(current<0)return;
 event.preventDefault();
 const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:current+(event.key==='ArrowRight'?1:-1);
 if(buttons[next]){selectMinute(next);buttons[next].focus();}
});
