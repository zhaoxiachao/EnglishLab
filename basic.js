'use strict';

// 课标的主词、词义和变体独立于音标例词。同一个词共用收藏键及原声地址。
function createBasicLibrary({$, button, el, saved, show}) {
  const records = new Map();
  for (const [id, name, full, stage, page, ipa, pos, meaning, clip] of basicData) {
    const audio = clip ?? vocabulary[id]?.[5] ?? null;
    records.set(id, {id, name, full, stage, page, data:[name,ipa,pos,meaning,{},audio]});
  }
  const storage = 'englishlab-basic-v1';
  const perPage = 20;
  const query = $('basic-search'), state = $('basic-state'), audioOnly = $('basic-audio');
  const pageMenu = $('basic-page'), counter = $('basic-count');
  const stages = [...document.querySelectorAll('[data-stage]')];
  const mastered = new Set();
  let stage = 2, page = 0, lastPage = 0, persistent = true;
  try {
    const progress = JSON.parse(localStorage.getItem(storage) || '{}');
    if ([0,2,3].includes(progress.stage)) stage = progress.stage;
    if (Number.isInteger(progress.page) && progress.page >= 0) page = progress.page;
    if (Array.isArray(progress.mastered)) {
      for (const id of progress.mastered) if (records.has(id)) mastered.add(id);
    }
  } catch { persistent = false; }
  let bookmark = page;
  function persist() {
    try {
      localStorage.setItem(storage, JSON.stringify({stage, page:bookmark, mastered:[...mastered]}));
    } catch { persistent = false; }
  }
  function updateCount(scope, length) {
    const known = scope.filter(r=>mastered.has(r.id)).length;
    counter.textContent = `已掌握 ${known}/${scope.length} · 筛选结果 ${length} 词` + (persistent ? '' : ' · 当前浏览器未能保存进度');
  }
  const stageRecords = () => [...records.values()].filter(r => !stage || r.stage===stage);
  let resultCount = 0;
  function update(next = 0) {
    const term = query.value.trim().toLowerCase().replaceAll('’', "'");
    const scope = stageRecords();
    const results = scope.filter(r => {
      if (audioOnly.checked && !r.data[5]) return false;
      if (state.value==='saved' && !saved.has(r.id)) return false;
      if (state.value==='known' && !mastered.has(r.id)) return false;
      if (state.value==='new' && mastered.has(r.id)) return false;
      return r.full.toLowerCase().includes(term) || r.data[3].includes(term);
    });
    // 先列出完整匹配，便于区分 miss / Miss 以及缩写和常见拼写变体。
    if (term) {
      const rank = r => r.name===query.value.trim() ? 0 : r.name.toLowerCase()===term ? 1 :
        r.full.toLowerCase().split(/[^a-z'-]+/).includes(term) ? 2 : r.name.toLowerCase().startsWith(term) ? 3 : 4;
      results.sort((a,b)=>rank(a)-rank(b));
    }
    lastPage = Math.max(0,Math.ceil(results.length/perPage)-1);
    page = Math.min(lastPage,Math.max(0,next));
    if (!term && state.value==='all' && !audioOnly.checked) bookmark=page;
    persist();
    stages.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.stage)===stage));
    resultCount = results.length;
    updateCount(scope,resultCount);
    pageMenu.replaceChildren();
    for (let start=0;start<results.length;start+=perPage) {
      const end = Math.min(start+perPage,results.length)-1;
      pageMenu.add(new Option(`第 ${start/perPage+1} 组 · ${results[start].name} – ${results[end].name}`,start/perPage));
    }
    if (!results.length) pageMenu.add(new Option('没有匹配项','0'));
    pageMenu.value=String(page);pageMenu.disabled=!results.length;
    $('basic-prev').disabled=$('basic-back').disabled=page===0;
    $('basic-next').disabled=$('basic-forward').disabled=page===lastPage;
    show(results.slice(page*perPage,(page+1)*perPage).map(r=>[{id:r.id,key:'basic'}]));
  }
  function reset() {
    query.value='';state.value='all';audioOnly.checked=false;update(bookmark);
  }
  stages.forEach(b=>b.onclick=()=>{stage=Number(b.dataset.stage);bookmark=0;update();});
  query.oninput=()=>update();state.onchange=()=>update();audioOnly.onchange=()=>update();
  $('basic-clear').onclick=reset;
  $('basic-prev').onclick=()=>update(page-1);
  $('basic-next').onclick=()=>update(page+1);
  pageMenu.onchange=()=>update(Number(pageMenu.value));
  const top=()=>$('word-panel').scrollIntoView();
  $('basic-top').onclick=top;
  $('basic-forward').onclick=()=>{update(page+1);top();};
  $('basic-back').onclick=()=>{update(page-1);top();};
  function decorate(id,main,row) {
    const r=records.get(id);
    if (r.full!==r.name) main.append(el('small',r.full.slice(r.name.length).trim(),'basic-variant'));
    const foot=el('div','','row spread basic-meta');
    const source=el('a',(r.stage===2?'小学':'初中新增')+' · 课标第 '+(r.page-7)+' 页');
    source.href='https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582349487953.pdf#page='+r.page;
    source.target='_blank';source.rel='noreferrer';
    const known=button('',()=>{
      if (mastered.has(id)) mastered.delete(id); else mastered.add(id);
      if (state.value==='new' || state.value==='known') return update(page);
      persist();sync();
      updateCount(stageRecords(),resultCount);
      if (!persistent) counter.textContent='进度仅在本次打开期间有效。';
    });
    function sync() {
      known.textContent=mastered.has(id)?'✓ 已掌握':'标为掌握';
      known.setAttribute('aria-pressed',mastered.has(id));
      known.setAttribute('aria-label',known.textContent+' '+r.name);
    }
    sync();foot.append(source,known);row.append(foot);
  }
  return {records, decorate, open:()=>update(page), savedChanged:()=>{if(state.value==='saved')update(page);}};
}
