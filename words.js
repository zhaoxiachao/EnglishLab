'use strict';

function createWordPractice({$, el, button, symbol, start, stop, current, shadow}) {
  const panel = $('word-panel');
  const list = $('word-list');
  const hideIPA = $('hide-ipa'), hideZH = $('hide-zh');
  const player = $('word-state'), content = $('word-mode');
  const storeKey = 'vowel-bench-saved-words';
  const parts = {n:'名词',v:'动词',adj:'形容词',adv:'副词',aux:'助动词',prep:'介词',限:'限定词',数:'数词',序:'序数词',代:'代词',感:'感叹词',名:'专名',连:'连词'};
  // 这些英式教材音与美式单词读法常有明显差异，不能把美音标成同音示范。
  const variants = {
    ia:'美式常读 /ɪr/',ea:'美式常读 /er/ 或 /ɛr/',ua:'美式常带 r，部分词也读 /ɔr/',
    o:'美式常读 /ɑ/ 或 /ɔ/',er:'美式常读 /ɝ/',ow:'美式常读 /oʊ/'
  };
  function accentNote(key, id, accent) {
    if (accent !== '美音') return '';
    if (key==='ah') return ['glass','path','bath','class','fast','banana'].includes(id) ? '美式常读 /æ/' : '美式读出 r';
    if (key==='aw' && id.includes('r')) return '美式读出 r';
    if (key==='schwa' && id.endsWith('r')) return '美式常读 /ɚ/';
    return variants[key] || '';
  }
  let mode = 'a', phones = [], spelling = '', rows = [], active = false;
  const saved = new Set();
  const basic = createBasicLibrary({$,button,el,saved,show:items=>{cancel();rows=items;render();}});
  function wordData({id,key}) {
    return key==='basic' ? basic.records.get(id).data : vocabulary[id];
  }
  try {
    const values = JSON.parse(localStorage.getItem(storeKey) || '[]');
    for (const id of values) if (Object.hasOwn(vocabulary,id) || basic.records.has(id)) saved.add(id);
  } catch { /* 无本地存储时仍可临时收藏。 */ }
  const target = () => phones[mode === 'b' ? 1 : 0];
  const tabs = [...$('word-tabs').querySelectorAll('button')];
  const entry = (id, key) => ({id, key});
  const itemKey = ({id,key}) => key + ':' + id;
  const cancel = () => { if (active) stop(); };
  function scope() {
    if (mode === 'pair') {
      const [a,b] = phones;
      const forward = contrastWords[a+' '+b];
      const pairs = forward || (contrastWords[b+' '+a] || []).map(([r,l]) => [l,r]);
      return pairs.map(([left,right]) => [entry(left,a),entry(right,b)]);
    }
    if (mode === 'saved') return [...saved].map(id => {
      if (!Object.hasOwn(vocabulary,id)) return [entry(id,'basic')];
      const matches = vocabulary[id][4];
      const key = phones.find(k => matches[k]) || Object.keys(matches)[0];
      return [entry(id,key)];
    });
    return soundWords[target()].map(id => [entry(id,target())]);
  }
  function instructions() {
    const noSound = rows.some(row => row.some(w => !pep[w.key]));
    const combo = mode!=='basic' && content.value === 'combo';
    const playable=rows.flat().filter(w=>wordData(w)[5]).length;
    $('word-play').disabled = !playable;
    $('sound-times-wrap').hidden = !combo;
    if (mode==='basic' || mode==='saved') {
      player.textContent = `当前${mode==='basic'?'组':'列表'} ${rows.length} 词 · ${playable} 条真人录音` +
        (playable<rows.length?' · 连播跳过暂无录音的词。':' · 点单词试听，点 ↻ 重复跟读。');
      return;
    }
    player.textContent = !rows.length ? '没有可播放的单词。' :
      `共 ${rows.length} ${mode === 'pair' ? '组' : '词'} · 点单词试听，点 ↻ 按设置跟读。` +
      (combo ? ' 单音用人教社示范' + (current()==='1' ? '二。' : '一。') + (noSound ? '缺独立音的组合只读词。' : '') : '');
  }
  function progress(session, message, item) {
    if (!active && !session?.words) return;
    active = !!session?.words;
    if (item || !active) {
      list.querySelectorAll('.is-playing').forEach(node => node.classList.remove('is-playing'));
      if (item?.word) list.querySelector(`[data-word="${item.word}"]`)?.classList.add('is-playing');
    }
    $('word-pause').disabled = $('word-stop').disabled = !active;
    $('word-pause').textContent = $('pause').textContent;
    player.textContent = message;
  }
  function play(items, preview = false) {
    const tracks = [];
    for (const item of items) {
      const {id,key} = item;
      const [name,,,,,audio] = wordData(item);
      if (!audio) continue;
      const word = itemKey(item);
      if (!preview && content.value === 'combo' && pep[key]) {
        const clip = pep[key].clips[current()==='1' ? 1 : 0];
        for (let i=0; i<Number($('sound-times').value); i++) {
          tracks.push({word, url:'audio/pep/'+clip.file, name:symbol(key)+' → '+name, gap:350});
        }
      }
      const times = preview ? 1 : Number($('word-times').value);
      for (let i=0; i<times; i++) tracks.push({word,url:audio[1],name:name+' · '+audio[0]});
    }
    start(tracks, !preview && $('word-loop').checked ? Infinity : 1);
  }
  function toggleSaved(id, b) {
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    if (mode === 'saved') {
      cancel(); rows = rows.filter(row => saved.has(row[0].id)); render();
    } else {
      b.textContent = saved.has(id) ? '★' : '☆';
      b.setAttribute('aria-pressed',saved.has(id));
    }
    tabs[3].textContent = '我的收藏 · '+saved.size;
    try { localStorage.setItem(storeKey, JSON.stringify([...saved])); }
    catch { player.textContent = '浏览器不允许存储，收藏仅在本次打开期间保留。'; }
    if (mode==='basic') basic.savedChanged();
  }
  function rowCard(item, index) {
    const {id,key} = item;
    const [name,ipa,pos,meaning,matches,audio] = wordData(item);
    const [accent,wordUrl,attribution] = audio || [];
    const positions = matches[key]?.[0] || [];
    const row = el('div','','word-row');
    row.dataset.word = itemKey(item);
    const main = el('div','','word-main');
    const link = audio ? button('',()=>play([item],true)) : el('strong','');
    link.className = 'word-spelling';
    if (audio) {
      link.setAttribute('aria-label','试听 '+name);
      link.append(el('span','▶','play-icon'));
    }
    let run;
    for (let i=0; i<name.length; i++) {
      const tag = positions.includes(i) ? 'mark' : 'span';
      if (!run || run.localName !== tag) {
        run = el(tag,''); link.append(run);
      }
      run.textContent += name[i];
    }
    const note = accentNote(key,id,accent);
    const pronunciation = el('div',`${note ? '英 ' : ''}/${ipa}/`,'word-ipa');
    if (note) pronunciation.append(el('small',' · '+note));
    pronunciation.hidden = hideIPA.checked;
    const gloss = el('div',(parts[pos] || pos)+' · '+meaning,'word-meaning');
    gloss.hidden = hideZH.checked;
    main.append(link,pronunciation,gloss);
    if (hideIPA.checked || hideZH.checked) {
      const show = button('看答案',()=>{
        const reveal = show.getAttribute('aria-expanded') !== 'true';
        pronunciation.hidden = !reveal && hideIPA.checked;
        gloss.hidden = !reveal && hideZH.checked;
        show.setAttribute('aria-expanded',reveal);
        show.textContent = reveal ? '收起答案' : '看答案';
      });
      show.setAttribute('aria-expanded','false'); main.append(show);
    }
    const controls = el('div','','word-actions');
    if (audio) controls.append(shadow.button(name, wordUrl, accent));
    const fav = button(saved.has(id) ? '★' : '☆',()=>toggleSaved(id,fav));
    fav.className = 'fav'; fav.setAttribute('aria-label','收藏 '+name);
    fav.setAttribute('aria-pressed',saved.has(id));
    const repeat = button('↻',()=>play([item]));
    repeat.setAttribute('aria-label','跟读 '+name); repeat.title = '按设置跟读';
    if (audio) {
      const source = el('a',accent,'word-source');
      source.href = attribution || 'word-sources.html#'+id; source.target='_blank'; source.rel='noreferrer';
      source.title='查看 '+name+' 的录音出处';
      controls.append(source,repeat);
    } else controls.append(el('small','暂无录音','word-source'));
    controls.append(fav);
    row.append(el('span',index,'number'),main,controls);
    if (key==='basic') basic.decorate(id,main,row);
    return row;
  }
  function render() {
    list.replaceChildren();
    list.classList.toggle('paired',mode==='pair');
    rows.forEach((row,i)=>{
      if (row.length===1) list.append(rowCard(row[0],String(i+1).padStart(2,'0')));
      else {
        const pair = el('div','','word-pair');
        const both = button('▶ 对听',()=>play(row));
        both.setAttribute('aria-label','对听 '+row[0].id+' 和 '+row[1].id);
        pair.append(rowCard(row[0],'A'),rowCard(row[1],'B'),both);
        list.append(pair);
      }
    });
    if (!rows.length) list.append(el('p',mode==='basic' ? '没有匹配的单词。可切到「全部」或清除筛选。' : mode==='saved' ? '点单词右侧的 ☆ 加入收藏，同一个词只收藏一次。' : '当前两音没有只差这一个音的词对。可以选择 /iː/ 和 /ɪ/，或 /e/ 和 /æ/。','muted'));
    for (const id of ['word-play','shuffle','word-reset']) $(id).disabled = !rows.length;
    instructions();
  }
  function filter() {
    if (mode==='basic') return basic.open();
    cancel();
    rows = scope().filter(([w])=>!spelling || vocabulary[w.id][4][w.key][1]===spelling);
    for (const btn of $('word-filters').children) btn.setAttribute('aria-pressed',btn.value===spelling);
    render();
  }
  function choose(next) {
    mode=next; spelling='';
    const library = mode==='basic';
    $('basic-tools').hidden=$('basic-footer').hidden=!library;
    $('word-tabs').hidden=library;
    $('word-filters').hidden=content.hidden=library;
    if (library) {
      content.value='word';
      $('word-title').textContent='课标基础词汇';
      $('word-sub').textContent='每组 20 词，按课标顺序。音标为主词的英式参考读法，录音口音见词旁标签。';
      basic.open();
      return;
    }
    for (const t of tabs) t.setAttribute('aria-pressed',t.dataset.mode===mode);
    tabs[0].textContent='A '+symbol(phones[0]);tabs[1].textContent='B '+symbol(phones[1]);
    tabs[3].textContent='我的收藏 · '+saved.size;
    const single = mode==='a' || mode==='b';
    const all = scope();
    $('word-title').textContent = single ? `${symbol(target())} 关联单词 · ${all.length}` : mode==='pair' ? '词对辨音' : '收藏复习';
    const filters = $('word-filters');filters.replaceChildren();
    if (single) {
      const counts = new Map();
      for (const [w] of all) {
        const spell = vocabulary[w.id][4][w.key][1];
        counts.set(spell,(counts.get(spell)||0)+1);
      }
      for (const [label,n] of [['',all.length],...counts]) {
        const b = button(`${label || '全部'} · ${n}`,()=>{spelling=label;filter();});
        b.value=label;filters.append(b);
      }
    }
    const notices = {
      ua:'传统英式 /ʊə/：优先听教材 sure、tour、poor。现代读法也有 /ɔː/；美音常带 r，只作口音对照。',
      ia:'教材 /ɪə/ 与美式带 r 的读法不同。先听 ear、near、here，再对照美式。',
      ea:'教材 /eə/ 与美式带 r 的读法不同。先听 hair、wear、share，再对照美式。',
      o:'先听教材中的 /ɒ/。美式录音中常读 /ɑ/ 或 /ɔ/，仅作口音对照。',
      ah:'注意美式 glass、path 等词常读 /æ/；带 r 的单词在美音中会读出 r。',
      er:'美式录音通常带 r 音，先模仿人教社的 her、girl、turn。',
      dz:'词尾 ds 在这些例词里读 /dz/，不要在 d 和 s 之间加元音。',
      ts:'词尾 ts 连着读。整词录音供跟读，暂无独立组合音。'
    };
    $('word-sub').textContent = single ? notices[target()] || '高亮部分对应目标音。点拼写筛选，省略号表示隔开书写的字母。' : mode==='pair' ? `按教材式音标只差一个音：A ${symbol(phones[0])} 与 B ${symbol(phones[1])}。先听再跟读，留意两段录音可能有口音差异。` : '收藏保存在当前浏览器。按单词去重，优先高亮当前 A 或 B 音。';
    filter();
  }
  for (const tab of tabs) tab.onclick = ()=>choose(tab.dataset.mode);
  $('word-play').onclick = ()=>play(rows.flat());
  $('word-pause').onclick = ()=>$('pause').click();
  $('word-stop').onclick = ()=>stop();
  $('shuffle').onclick = ()=>{
    cancel();
    for (let i=rows.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [rows[i],rows[j]]=[rows[j],rows[i]];
    }
    render();
  };
  $('word-reset').onclick = filter;
  for (const box of [hideIPA,hideZH]) box.onchange=()=>{cancel();render();};
  for (const id of ['word-mode','sound-times','word-times','word-loop']) $(id).onchange=()=>{cancel();instructions();};
  return {
    progress,
    openBasic() {panel.hidden=false;choose('basic');},
    open(i) {choose(i ? 'b':'a'); $('word-title').focus({preventScroll:true});panel.scrollIntoView();},
    select(letters, pair, slot) {
      panel.hidden=letters; phones=[...pair];
      if (!letters) choose(slot ? 'b' : 'a');
    }
  };
}
