'use strict';
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function glyph(kind, changed = false) {
    const shapes = {
      bear: '<circle cx="27" cy="25" r="10"/><circle cx="73" cy="25" r="10"/><ellipse cx="50" cy="48" rx="31" ry="29"/><ellipse cx="50" cy="81" rx="24" ry="16"/><circle cx="40" cy="43" r="2" fill="currentColor"/><circle cx="60" cy="43" r="2" fill="currentColor"/><ellipse cx="50" cy="56" rx="8" ry="6"/>',
      train: '<path d="M15 66V34h27v32m0-13h36V30h9v36H10m9-24h16M52 37h16v16H52"/><circle cx="28" cy="76" r="9"/><circle cx="68" cy="76" r="9"/><path d="M7 88h85"/>',
      book: '<path d="M50 26C36 18 20 20 9 27v55c16-8 29-8 41 0 12-8 25-8 41 0V27c-12-7-27-9-41-1Zm0 0v56M18 38l23-3m-23 15 23-3m17-12 23 3m-23 9 23 3"/>',
      star: '<path d="m50 8 12 26 29 4-21 21 5 29-25-14-25 14 5-29L9 38l29-4Z"/>' + (changed ? '' : '<circle cx="50" cy="49" r="10"/>'),
      blocks: `<rect x="12" y="43" width="38" height="38"/><rect x="50" y="43" width="38" height="38"/><rect x="31" y="5" width="38" height="38"/><text x="50" y="32" text-anchor="middle" font-size="24" stroke="none" fill="currentColor">${changed?'4':'3'}</text><path d="M20 55h22m16 0h22M20 68h22m16 0h22"/>`,
      ball: '<circle cx="50" cy="50" r="37"/><path d="M16 35q34 22 68 0"/>' + (changed ? '' : '<path d="M16 65q34-22 68 0"/>'),
      lamp: `<path d="M22 41 34 11h32l12 30ZM50 41v43M29 86h42"/><circle cx="50" cy="36" r="7" fill="currentColor" opacity="${changed?'.05':'.55'}"/>${changed?'':'<path d="m18 53-7 8m71-8 7 8M50 51v9"/>'}`,
      clock: `<circle cx="50" cy="45" r="34"/><path d="M50 11v5m34 29h-5M16 45h5M50 45V22m0 23 14-18"/><text x="50" y="95" text-anchor="middle" font-size="14" stroke="none" fill="currentColor">${changed?'23:50':'23:59'}</text>`,
      gift: '<rect x="13" y="35" width="74" height="51"/><path d="M9 28h82v14H9Z"/>' + (changed ? '' : '<path d="M47 28v58h9V28M50 27C22 25 20 5 36 9c13 3 14 18 14 18s4-17 16-18c16-1 12 17-16 18Z"/>'),
      window: '<rect x="15" y="8" width="70" height="78"/><path d="M50 8v78M15 47h70M6 89h88m-64-66 7 4m28 35 6 8m-37-7 5 4"/>',
      table: '<path d="M8 35h84v15H8Zm9 15v39m66-39v39M30 35V20h40v15"/>',
      pine: '<path d="m50 8-24 30h13L15 64h20L17 88h66L65 64h20L61 38h13ZM50 88v9"/>'
    };
    return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${shapes[kind] || shapes.book}</svg>`;
  }
  const names = {bear:'Мишка',train:'Поезд',book:'Книга',star:'Звезда',blocks:'Кубики',ball:'Мяч',lamp:'Светильник',clock:'Часы',gift:'Подарочная коробка',window:'Окно',pine:'Веточка хвои'};
  function scene(l, right = false, selected = [], readonly = false) {
    const objects = l.scene === 'toys' ? ['bear','star','train','book','blocks','gift','lamp','ball','clock'] : ['lamp','clock','window','book','bear','gift','train','star','ball'];
    return `<div class="archive-scene ${l.scene==='room'?'room-scene':''}" aria-label="${right?'Второй':'Первый'} отпечаток">${objects.map(kind => {
      const diff = right && l.differences.includes(kind);
      const descriptions = {star:'без внутреннего круга',blocks:'с цифрой 4',ball:'с одной полосой',lamp:'без света',clock:'с временем 23:50',gift:'без ленты'};
      const label = names[kind] + (diff ? ', ' + descriptions[kind] : ', исходный вид');
      const body = `${glyph(kind,diff)}<span class="scene-caption">${esc(names[kind])}</span>${l.tags?`<span class="scene-tag">${esc(l.tags[kind])}</span>`:''}`;
      return right && !readonly ? `<button type="button" class="scene-object ${selected.includes(kind)?'selected':''}" data-difference="${kind}" aria-label="${label}" aria-pressed="${selected.includes(kind)}">${body}</button>` : `<div class="scene-object" role="img" aria-label="${label}">${body}</div>`;
    }).join('')}</div>`;
  }
  function coordinateGrid(l) {
    const n=l.grid[0].length;
    return `<div class="letter-grid" style="--columns:${n+1}"><span class="coordinate">↓ / →</span>${Array.from({length:n},(_,i)=>`<span class="coordinate">${i+1}</span>`).join('')}${l.grid.map((row,r)=>`<span class="coordinate">${r+1}</span>${[...row].map(c=>`<span>${esc(c)}</span>`).join('')}`).join('')}</div><p class="coordinate-route">${l.coords.map(c=>`<span>${c[0]},${c[1]}</span>`).join(' ')}</p>`;
  }
  function render(l, d) {
    if(l.type==='skyline'){
      const cells=[];cells.push('<span></span>',...l.skyline.top.map(v=>`<span class="sky-clue">${v}</span>`),'<span></span>');
      for(let r=0;r<3;r++){cells.push(`<span class="sky-clue">${l.skyline.left[r]}</span>`);for(let c=0;c<3;c++){const id=`${r},${c}`;cells.push(`<label class="sky-tower"><span class="sr-only">Строка ${r+1}, столбец ${c+1}</span><select data-skyline="${id}" aria-label="Высота, строка ${r+1}, столбец ${c+1}"><option value="">—</option>${[1,2,3].map(v=>`<option value="${v}" ${String(d.skyline?.[id])===String(v)?'selected':''}>${v}</option>`).join('')}</select></label>`);}cells.push(`<span class="sky-clue">${l.skyline.right[r]}</span>`);}
      cells.push('<span></span>',...l.skyline.bottom.map(v=>`<span class="sky-clue">${v}</span>`),'<span></span>');return `<div class="skyline-grid">${cells.join('')}</div>`;
    }
    if(l.type==='route-cipher'||l.type==='wind-maze')return `<div class="route-grid" style="--route-cols:${l.board[0].length}">${l.board.flatMap((row,r)=>row.map((ch,c)=>{const blocked=(l.blocked||[]).some(p=>p[0]===r&&p[1]===c);const start=l.type==='route-cipher'?r===0&&c===0:r===l.board.length-1&&c===0;const end=l.type==='route-cipher'?r===l.board.length-1&&c===row.length-1:r===0&&c===row.length-1;return `<div class="route-cell ${blocked?'closed':''}" aria-label="Строка ${r+1}, столбец ${c+1}${blocked?', закрыто':', '+ch}">${blocked?'×':`${start?'<small>СТАРТ</small>':end?'<small>ФИНИШ</small>':'<small></small>'}<b>${ch}</b>${l.weights?`<i>${l.weights[r][c]}</i>`:''}`}</div>`;})).join('')}</div>`;

    if (l.type==='blocks') return `<div class="block-layers">${l.layers.map((layer,i)=>`<figure><figcaption>${['Нижний слой','Средний слой','Верхний слой'][i]}</figcaption><div class="block-grid">${layer.flat().map(v=>`<span class="block ${v?'filled':''}" aria-label="${v?'Кубик':'Пусто'}"></span>`).join('')}</div></figure>`).join('')}</div>`;
    if (l.type==='grid-route') return coordinateGrid(l);
    if (l.type==='differences'||l.type==='differences-word') return `<div class="paired-scenes"><section><h3>Первый отпечаток</h3>${scene(l)}</section><section><h3>Второй отпечаток</h3>${scene(l,true,Array.isArray(d.selected)?d.selected:[])}</section></div><p class="small" role="status">Отмечено: ${d.selected?.length||0} из ${l.differences.length}. Нажми повторно, чтобы снять отметку.</p>`;
    if (l.type==='path') {
      const selected=Array.isArray(d.path)?d.path:[];
      return `<div class="wind-grid">${l.pathGrid.flatMap((row,r)=>row.map((v,c)=>{const id=`${r},${c}`;return `<button type="button" class="wind-cell ${selected.includes(id)?'selected':''}" data-path-cell="${id}" aria-label="Строка ${r+1}, столбец ${c+1}, ${v}, ${l.arrows[r][c]}${id===l.path[0]?', старт':''}"><small>${id===l.path[0]?'СТАРТ':`${r+1},${c+1}`}</small><b>${v}</b><span>${l.arrows[r][c]}</span></button>`;})).join('')}</div><p class="path-letters" role="status">${selected.map(id=>{const [r,c]=id.split(',').map(Number);return l.pathGrid[r][c];}).join(' · ')||'Начни со СТАРТА'}</p><button type="button" class="text-link" data-path-reset>Пройти маршрут заново</button>`;
    }
    if (l.type==='photo-code') return `<div class="photo-frames">${l.frames.map(f=>`<figure class="archive-frame"><span class="frame-stamp" aria-label="Печать">${f.stamp}</span>${glyph('window')}<strong>${f.digit}</strong><figcaption>${f.date || f.year+' год'}</figcaption></figure>`).join('')}</div>`;
    if (l.type==='document-choice') return `<div class="document-cards">${l.documents.map(v=>`<article><h3>${v.name}</h3><p class="document-number">№ ${v.number}</p><p>${v.date}</p>${v.claim?`<p class="document-claim">«${esc(v.claim)}»</p>`:''}<span class="signature">${v.signature}</span></article>`).join('')}</div>`;
    if (l.type==='word-filter') return `<div class="word-chips">${l.words.map((v,i)=>`<span><small>${i+1}</small>${esc(v)}</span>`).join('')}</div>`;
    if (l.type==='anagram') return `<div class="word-chips anagram">${l.text.split(' ').map(c=>`<span>${esc(c)}</span>`).join('')}</div>`;
    if (l.type==='clock-set') return `<div class="time-setting"><label>Часы<select data-hour><option value="">—</option>${Array.from({length:24},(_,i)=>`<option value="${i}" ${String(d.hour)===String(i)?'selected':''}>${String(i).padStart(2,'0')}</option>`).join('')}</select></label><span>:</span><label>Минуты<select data-minute><option value="">—</option>${Array.from({length:60},(_,i)=>`<option value="${i}" ${String(d.minute)===String(i)?'selected':''}>${String(i).padStart(2,'0')}</option>`).join('')}</select></label></div>`;
    if (l.table) return `<div class="table-scroll" tabindex="0" role="region" aria-label="Таблица условий; можно прокрутить в сторону"><table class="puzzle-table compact-table"><thead><tr>${l.table[0].map(v=>`<th scope="col">${esc(v)}</th>`).join('')}</tr></thead><tbody>${l.table.slice(1).map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    return null;
  }
  function validate(l,d) {
    if(l.type==='skyline'){const ok=l.solution.every((row,r)=>row.every((v,c)=>Number(d.skyline?.[`${r},${c}`])===v));return [ok,'Высоты пока не согласованы со всеми видами. Проверь строки, столбцы и числа у краёв.'];}

    if(l.type==='differences'||l.type==='differences-word') { const a=Array.isArray(d.selected)?d.selected:[]; const ok=a.length===l.differences.length&&l.differences.every(v=>a.includes(v));return l.type==='differences-word'&&ok?null:[ok,'Проверь выбранные места на втором отпечатке.']; }
    if(l.type==='path' && (!Array.isArray(d.path) || d.path.length!==l.path.length)) return [false,'Сначала пройди маршрут по стрелкам до конечной клетки.'];
    if(l.type==='clock-set') return [String(d.hour)==='23'&&String(d.minute)==='59','Проверь час и минуту: до полуночи остаётся ровно одна минута.'];
    return null;
  }
  function handle(button,l,d) {
    if(button.hasAttribute('data-difference')) { d.selected=Array.isArray(d.selected)?d.selected:[]; const id=button.dataset.difference;d.selected=d.selected.includes(id)?d.selected.filter(v=>v!==id):[...d.selected,id];return {handled:true}; }
    if(button.hasAttribute('data-path-reset')) {d.path=[];return {handled:true};}
    if(button.hasAttribute('data-path-cell')) {
      d.path=Array.isArray(d.path)?d.path:[];
      if(button.dataset.pathCell!==l.path[d.path.length])return {handled:true,message:d.path.length===l.path.length?'Маршрут завершён. Введи получившееся слово.':'Эта клетка не следующая по стрелке. Попробуй продолжить от последней отмеченной.'};
      d.path.push(button.dataset.pathCell);return {handled:true};
    }
    return {handled:false};
  }
  window.GamePuzzles={render,validate,handle,glyph,scene};
})();
