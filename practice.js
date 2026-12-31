'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const status = $('status');
  if (typeof pep === 'undefined' || typeof american === 'undefined') {
    status.textContent = '未加载音源表，请检查 audio/pep/manifest.js 是否与网页一起保存。';
    return;
  }
  const groups = [
    ['长元音', 'ee er ah aw oo'], ['短元音', 'ih e ae uh o uu schwa'],
    ['双元音', 'ay ai oi ow au ia ea ua'], ['爆破音', 'p b t d k g'],
    ['摩擦音', 'f v th dh s z sh zh h'], ['破擦音', 'ch dj'],
    ['鼻音与其他', 'm n ng l r w y'], ['辅音组合', 'ts dz tr dr']
  ];
  const alphabet = [['字母名', Object.keys(pep).filter(id => id.startsWith('letter-')).join(' ')]];
  const clusters = {ts:['ts','cats'], dz:['dz','beds'], tr:['tr','tree'], dr:['dr','drink']};
  // 教材音标和美式文件名不是同一套记法，尤其不能把 j.mp3 当成 /j/。
  const usKeys = {ee:'i', er:'er', e:'eh', oo:'uw', o:null, ia:null, ea:null, ua:null,
    th:'th-voiceless', dh:'th-voiced', dj:'j', y:null};
  const usSymbols = {ee:'i', er:'ɝ', ah:'ɑ', aw:'ɔ', oo:'u', e:'ɛ', ow:'oʊ', r:'ɹ'};
  const tips = {
    ee:'舌面前部抬高，嘴角自然展开，音色保持稳定。', ih:'比 /iː/ 稍低、稍松，别只把长音缩短。',
    e:'下巴比 /ɪ/ 再放低一点，舌尖靠近下齿。', ae:'舌位靠前，下巴再放低一些，和 /e/ 对照。',
    er:'舌面居中，嘴唇放松。美式对应练习带卷舌色彩。', schwa:'嘴唇、下巴都放松。留意 sister 末尾的轻音。',
    uh:'嘴唇不收圆，开口自然。和 /ɑː/ 比一比。', ah:'下巴放低，舌位靠后，嘴唇不收圆。',
    aw:'舌位偏后，双唇收圆，保持稳定。', o:'比 /ɔː/ 开口更大，短促收尾。',
    oo:'双唇收圆，舌面抬高，不要在前面加 /w/。', uu:'嘴唇略圆，比 /uː/ 更松，舌位稍低。',
    ay:'从 /e/ 附近向 /ɪ/ 滑动，读成一个音节。', ai:'开口起音，再向 /ɪ/ 平滑收拢。',
    oi:'圆唇起音，再向 /ɪ/ 滑动，嘴角逐渐展开。', ow:'从较放松的位置滑向圆唇，注意英美起点不同。',
    au:'开口起音，收尾时嘴唇渐圆。', ia:'从 /ɪ/ 向中央轻轻滑动，不读成两个音节。',
    ea:'从 /e/ 附近向中央滑动，结尾放松。', ua:'圆唇起音，结尾向中央放松；不同口音有差异。',
    p:'双唇闭住再放开，试着感受 park 开头的送气。', b:'双唇闭住再放开，对比 /p/，送气较弱。',
    t:'舌尖抵上齿龈再放开，体会 talk 开头的送气。', d:'舌尖抵上齿龈再放开，和 /t/ 对照。',
    k:'舌后部抬向软腭，短暂阻气再释放。', g:'舌后部抬向软腭，和 /k/ 对照，送气较弱。',
    f:'上齿轻触下唇，持续送气，声带不振动。', v:'上齿轻触下唇，保持摩擦并让声带振动。',
    th:'舌尖轻靠上齿边缘，送气，不要咬紧。', dh:'和 /θ/ 的位置相似，轻触喉咙感受振动。',
    s:'舌尖靠近上齿龈，让气流从窄缝通过。', z:'用 /s/ 的舌位发声，感受声带振动。',
    sh:'舌面靠近齿龈后方，嘴唇略圆，持续送气。', zh:'保持 /ʃ/ 的口型并振动声带，听 usually 中间的音。',
    h:'张开声门轻轻呼气，口型准备好下一个元音。', ch:'先阻住气流再摩擦放开，连成一个音。',
    dj:'与 /tʃ/ 对照，发音时声带参与振动。', m:'双唇合上，气流经鼻腔出来。',
    n:'舌尖抵上齿龈，气流经鼻腔出来。', ng:'舌后部抬向软腭，听 thing 的词尾，不追加 /ɡ/。',
    l:'舌尖轻抵上齿龈，让气流从舌两侧通过。', r:'舌尖不碰上齿龈，听 right 开头的过渡。',
    w:'先收圆双唇，再快速过渡到后面的元音。', y:'舌面前部抬高，滑入后面的元音，像 yes 的开头。',
    ts:'先做 /t/ 的阻塞，再接 /s/，中间不插入元音。', dz:'从 /d/ 连到 /z/，注意 beds 的词尾。',
    tr:'从 /t/ 滑向 /r/，不要在中间加元音。', dr:'从 /d/ 滑向 /r/，一口气读完 drink 的开头。'
  };
  const letterNames = 'eɪ biː siː diː iː ef dʒiː eɪtʃ aɪ dʒeɪ keɪ el em en əʊ piː kjuː ɑː es tiː juː viː ˈdʌbəljuː eks waɪ zed ziː'.split(' ');
  const letterIPA = Object.fromEntries(alphabet[0][1].split(' ').map((k,i) => [k,letterNames[i]]));
  let letters = false, source = '0', slot = 0;
  const sounds = ['ee','ih'], names = ['letter-a','letter-b'];
  const pair = () => letters ? names : sounds;
  const current = () => letters ? (source === 'us' ? '0' : source) : source;
  const symbol = k => letterIPA[k] ? (k === 'letter-z2' ? 'Z②' : k === 'letter-z' ? 'Z①' : pep[k].label) : `/${pep[k]?.label ?? clusters[k][0]}/`;
  const usPath = key => 'audio/american-english-sounds/' + american[key][0];
  function track(k, word = false) {
    const entry = pep[k];
    if (!entry) return null;
    if (current() === 'us') {
      const key = Object.hasOwn(usKeys,k) ? usKeys[k] : k;
      if (!american[key]) return null;
      const label = `/${usSymbols[k] || entry.label}/`;
      return {url:usPath(key), name:label, detail:`美式 ${label} · ${american[key][2]}`, link:american[key][1]};
    }
    const clip = entry.clips[word ? 2 : Number(current())];
    const unit = entry.unit ? `Unit ${entry.unit}` : 'Starter Unit 1';
    return {url:'audio/pep/'+clip.file, name:word ? entry.word : symbol(k),
      detail:`七上 ${unit} · 原轨 ${clip.start.toFixed(2)}–${clip.end.toFixed(2)} 秒`,link:entry.url};
  }

  // 每次播放使用独立会话。切换音源或快速连点时，旧回调不能推进新队列。
  const speed = $('speed'), repeats = $('repeats'), gap = $('gap');
  let session = null;
  const shadow = createRecorder({stopPlayback: stop});
  const lexicon = createWordPractice({$, el, button, symbol, start, stop, current, shadow});
  function showStatus(message, item) {
    status.textContent = message;
    lexicon.progress(session, message, item);
  }
  function stop(message = '已停止。') {
    const old = session;
    session = null;
    if (old) {
      clearTimeout(old.timer);
      old.audio.onended = old.audio.onerror = null;
      old.audio.pause();
    }
    $('pause').disabled = $('stop-all').disabled = true;
    $('pause').textContent = '暂停';
    showStatus(message);
  }
  function start(tracks, count = 1) {
    if (!tracks.length || tracks.some(t => !t)) return stop('暂无对应录音，请换音源或选择有录音的项目。');
    stop('正在准备…');
    const job = {audio:new Audio(), index:0, paused:false, waiting:false, words:!!tracks[0].word};
    session = job;
    $('pause').disabled = $('stop-all').disabled = false;
    const fail = () => { if (job === session) stop('播放失败，请确认本地音频文件完整后重试。'); };
    const play = () => {
      const which = job.index % tracks.length;
      const t = tracks[which];
      job.waiting = false;
      job.label = job.words ? `${t.name} · ${which+1}/${tracks.length}` : `${tracks.length === 2 ? 'AB'[which]+' · ' : ''}${t.name}  ${Math.floor(job.index/tracks.length)+1}/${count}`;
      showStatus('正在播放 '+job.label, t);
      job.audio.src = t.url;
      job.audio.playbackRate = Number(speed.value);
      job.audio.play().catch(fail);
    };
    const wait = () => {
      job.deadline = performance.now() + job.remaining;
      showStatus('请跟读 · '+job.label);
      job.timer = setTimeout(() => { if (session === job && !job.paused) play(); }, job.remaining);
    };
    job.resume = () => {
      if (job.waiting) return wait();
      showStatus('正在播放 '+job.label);
      job.audio.play().catch(fail);
    };
    job.audio.onerror = fail;
    job.audio.onended = () => {
      if (session !== job) return;
      if (++job.index >= count*tracks.length) return stop('播放结束，再自己读一遍。');
      job.waiting = true;
      job.remaining = tracks[(job.index-1)%tracks.length].gap ?? Number(gap.value)*1000;
      if (!job.paused) wait();
    };
    play();
  }
  $('pause').onclick = () => {
    const job = session;
    if (!job) return;
    job.paused = !job.paused;
    $('pause').textContent = job.paused ? '继续' : '暂停';
    if (!job.paused) return job.resume();
    if (job.waiting) {
      clearTimeout(job.timer);
      job.remaining = Math.max(0,job.deadline-performance.now());
    } else job.audio.pause();
    showStatus('暂停 · '+job.label);
  };
  $('stop-all').onclick = () => stop();
  $('repeat').onclick = () => start([track(pair()[slot])],Number(repeats.value));
  $('play-all').onclick = () => start(pair().map(k => track(k)),Number(repeats.value));
  const wordPair = {url:'audio/word-contrast.mp3',name:'beat / bit'};
  $('words').onclick = () => start([wordPair]);
  $('classic').onclick = () => start([
    {url:'audio/vowel-iy.mp3',name:'美式 /i/'},
    {url:'audio/vowel-i.mp3',name:'美式 /ɪ/'},wordPair
  ],Number(repeats.value));
  $('contrast').onclick = () => start([{url:'audio/vowel-contrast.mp3',name:'/i/ 和 /ɪ/'}]);
  $('rhotic').onclick = () => start([{url:usPath('schwa-r'),name:'美式 /ɚ/ 词例'}]);

  function el(tag,text,cls) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function button(text,action) {
    const b = el('button',text);
    b.onclick = action;
    return b;
  }
  function unavailable(k) {
    return clusters[k] ? '辅音组合 · 可通过下方单词练习，暂无独立录音' : '暂无对应的美式录音，可切回人教社。';
  }
  function card(k,i) {
    const node = $(i ? 'cardB' : 'cardA');
    const t = track(k);
    const head = el('div','','row spread');
    head.append(el('span',i ? 'B / 对比' : 'A / 练习','tag'),el('strong',symbol(k),'symbol'),
      el('span',letters ? `/${letterIPA[k]}/` : (pep[k]?.word ?? clusters[k][1]),'example'));
    node.replaceChildren(head,el('p',letters ? '这是字母名称，不是它在单词中的所有读音。' : tips[k]));
    if (!letters) {
      const jump = button('关联单词 · '+soundWords[k].length, () => lexicon.open(i));
      jump.className = 'word-jump';
      node.append(jump);
    }
    if (!t) {node.append(el('p',unavailable(k),'muted'));return;}
    const actions = el('div','','row');
    actions.append(button(current()==='us' ? '▶ 美式练习' : letters ? '▶ 字母名' : '▶ 单音',()=>start([t])),
      button('重复跟读',()=>start([t],Number(repeats.value))));
    if (!letters && current()!=='us') actions.append(button('例词 · '+pep[k].word,()=>start([track(k,true)])));
    const sourceLabel = current()==='us' ? t.detail : `人教社 · 示范${current()==='1' ? '二' : '一'}`;
    actions.append(shadow.button(t.name, t.url, sourceLabel));
    const link = el('a',t.detail,'muted');
    link.href = t.link; link.target = '_blank'; link.rel = 'noreferrer';
    node.append(actions,link);
  }
  function refresh() {
    const p = pair();
    $('slotA').setAttribute('aria-pressed',slot===0);
    $('slotB').setAttribute('aria-pressed',slot===1);
    $('slotA').textContent = 'A  '+symbol(p[0]);
    $('slotB').textContent = 'B  '+symbol(p[1]);
    for (const b of document.querySelectorAll('.tile')) {
      const k = b.dataset.key;
      b.classList.toggle('a',k===p[0]); b.classList.toggle('b',k===p[1]);
      b.setAttribute('aria-pressed',p.includes(k));
    }
    p.forEach(card);
    lexicon.select(letters, sounds, slot);
    $('play-all').disabled = p.some(k => !track(k));
    $('repeat').disabled = !track(p[slot]);
    $('repeat').textContent = `跟读 ${symbol(p[slot])}`;
    $('play-all').textContent = `▶ 播放一轮 · ${symbol(p[0])} → ${symbol(p[1])}`;
    $('hint').textContent = `点选即试听并更换 ${'AB'[slot]}。` + (letters ? '字母名与单音分开练，Z 有两种读法。' : current()==='us' ? '美式原轨可能包含词例或组合，虚线框无对应录音。' : '实线框有独立单音，虚线框可练关联单词。');
  }
  function select(k) {
    const p = pair();
    if (p[1-slot] === k) slot = 1-slot;
    p[slot] = k;
    refresh();
    const t = track(k);
    if (t) start([t]); else stop(unavailable(k));
  }
  function board() {
    $('sounds').setAttribute('aria-pressed',!letters);
    $('letters').setAttribute('aria-pressed',letters);
    $('extra').hidden = letters;
    for (const b of document.querySelectorAll('[data-source]')) {
      b.disabled = letters && b.dataset.source==='us';
      b.setAttribute('aria-pressed',current()===b.dataset.source);
    }
    $('board').replaceChildren();
    for (const [title,list] of letters ? alphabet : groups) {
      const group = el('div','','group'), keys = el('div','','keys');
      for (const k of list.split(' ')) {
        const b = button(symbol(k),()=>select(k));
        const t = track(k);
        b.dataset.key = k;
        b.className = t ? 'tile' : 'tile missing';
        if (!t) b.append(el('small','暂无录音'));
        else if (current()==='us') b.append(el('small',t.detail.split(' · ')[1]));
        b.title = t ? t.detail : unavailable(k);
        keys.append(b);
      }
      group.append(el('h3',title),keys);
      $('board').append(group);
    }
    refresh();
  }
  $('slotA').onclick = () => {slot=0;refresh();};
  $('slotB').onclick = () => {slot=1;refresh();};
  for (const b of document.querySelectorAll('[data-source]')) b.onclick = () => {
    source = b.dataset.source;
    stop('已切换至'+b.textContent+'。');board();
  };
  const main = document.querySelector('main');
  const controls = $('speed-control').parentElement;
  const gapControl = gap.parentElement;
  const speedControl = $('speed-control');
  for (const id of ['letters','sounds','basic']) $(id).onclick = () => {
    const library = id==='basic';
    stop();
    main.classList.toggle('library',library);
    $('basic').setAttribute('aria-pressed',library);
    main.querySelector('h1').textContent=library ? '基础 1600 词' : '音标跟读室';
    if (library) {
      $('sounds').setAttribute('aria-pressed','false');
      $('letters').setAttribute('aria-pressed','false');
      $('basic-settings').append(speedControl,gapControl);
      lexicon.openBasic();
      return;
    }
    controls.prepend(speedControl);
    repeats.parentElement.after(gapControl);
    letters = id==='letters';slot=0;
    stop(letters ? '字母练习 · Starter Unit 1' : '音标练习 · 点击试听'); board();
  };
  const settings = [speed,repeats,gap];
  const key = 'vowel-bench-settings';
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const item of settings) if ([...item.options].some(o => o.value===saved[item.id])) item.value=saved[item.id];
  } catch { /* 本地存储不可用时保留默认值 */ }
  for (const item of settings) item.onchange = () => {
    if (session) session.audio.playbackRate = Number(speed.value);
    try {localStorage.setItem(key,JSON.stringify(Object.fromEntries(settings.map(c=>[c.id,c.value]))));} catch { /* 仅本次生效 */ }
  };
  board();
})();
