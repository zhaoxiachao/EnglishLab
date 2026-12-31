'use strict';

// 录音和对听均在独立弹窗进行。以原声文件为键，区分同一音标的不同示范。
function createRecorder({stopPlayback}) {
  const dialog = document.getElementById('shadow');
  const ui = id => document.getElementById('shadow-' + id);
  const status = ui('status'), device = ui('device'), stopButton = ui('stop');
  const supported = window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.MediaRecorder;
  const player = new Audio();
  let target, take, task, database, saving = false;

  function render(message) {
    status.textContent = message;
    ui('start').hidden = !!task;
    stopButton.hidden = !task;
    stopButton.disabled = task?.phase === 'finishing';
    stopButton.textContent = task?.phase === 'recording' ? '结束录音' : task?.phase === 'request' ? '取消录音' : '停止';
    ui('record').textContent = take ? '重新录音' : '直接录音';
    ui('auto').disabled = ui('record').disabled = device.disabled = !supported || !!task || saving;
    ui('reference').disabled = !!task || saving;
    ui('take').hidden = !take;
    ui('info').textContent = take ? `${take.seconds.toFixed(1)} 秒 · ${take.id ? '已保存' : '临时录音'}` : '';
    for (const b of dialog.querySelectorAll('#shadow-take button, #shadow-take select, #shadow-list button')) {
      b.disabled = !!task || saving;
    }
    ui('save').disabled = !take || !!take.id || !!task || saving;
    ui('discard').textContent = take?.id ? '移出试听' : '删除临时录音';
  }

  function replaceTake(next) {
    if (take) URL.revokeObjectURL(take.url);
    take = next ? {...next, url:URL.createObjectURL(next.blob)} : null;
  }
  function release(job) {
    clearInterval(job.tick);
    clearTimeout(job.limit);
    job.stream?.getTracks().forEach(t => t.stop());
    if (job.context) {
      job.context.close().catch(()=>{});
      job.context = null;
    }
    ui('level').textContent = '';
  }
  function cancel(message = '已停止。') {
    const old = task;
    task = null;
    if (old) {
      clearTimeout(old.delay);
      player.onended = player.onerror = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
      if (old.recorder?.state === 'recording') old.recorder.stop();
      release(old);
    }
    render(message);
  }
  function fail(job, message) {
    if (task === job) cancel(message);
  }

  // 每段都以 ended 为准。关窗、切后台或停止时，未完成的旧回调不得启动录音。
  function play(mode) {
    if (task) return;
    const auto = mode === 'auto';
    const job = task = {phase:'playing'};
    const rounds = mode === 'compare' ? Number(ui('rounds').value) : 1;
    const queue = mode === 'compare' ? Array(rounds).fill(['original','mine']).flat() : [mode];
    let i = 0;
    const blocked = () => fail(job, '播放未成功，请再点一次播放，或检查本地音频。');
    const next = () => {
      if (job !== task) return;
      const mine = queue[i] === 'mine';
      const prefix = mode === 'compare' ? `第 ${Math.floor(i/2)+1}/${rounds} 轮 · ` : '';
      render(prefix + (mine ? '正在播放我的录音' : '正在播放原声') + (auto ? '，结束后将开启麦克风。' : '。'));
      player.src = mine ? take.url : target.url;
      player.onerror = blocked;
      player.onended = () => {
        if (task !== job) return;
        if (auto) {
          render('准备录音，请稍候…');
          job.delay = setTimeout(()=>record(true,job),400);
        } else if (++i < queue.length) {
          render('稍停，准备播放下一段…');
          job.delay = setTimeout(next,600);
        } else cancel(mode === 'compare' ? '对听结束。试着比较音色、时长和重音。' : '播放结束。');
      };
      player.play().catch(blocked);
    };
    next();
  }

  async function devices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const inputs = (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput' && d.deviceId && d.deviceId!=='default');
      const selected = device.value;
      device.replaceChildren(new Option('系统默认设备',''));
      inputs.forEach((d,i)=>device.add(new Option(d.label || `麦克风 ${i+1}`,d.deviceId)));
      if (inputs.some(d=>d.deviceId===selected)) device.value = selected;
    } catch { /* 浏览器禁止枚举时仍可使用默认设备。 */ }
  }
  function finish(job) {
    if (task !== job || job.phase !== 'recording') return;
    job.phase = 'finishing';
    render('正在整理录音…');
    job.seconds = (performance.now()-job.since)/1000;
    job.recorder.stop();
    release(job);
  }
  function monitor(job) {
    // 只判断是否有声音，不尝试推断发音准确度。手动录音不因停顿提前结束。
    let analyser, samples, lastSound = 0;
    try {
      const ctx = job.context = new AudioContext();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      samples = new Float32Array(analyser.fftSize);
      ctx.createMediaStreamSource(job.stream).connect(analyser);
      ctx.resume().catch(()=>{});
    } catch { analyser = null; }
    const limit = target.long ? 45 : 12;
    job.limit = setTimeout(()=>finish(job),limit*1000);
    job.tick = setInterval(()=>{
      if (task !== job) return;
      const now = performance.now(), elapsed = now - job.since;
      let level = '请手动结束';
      if (analyser && job.context.state === 'running') {
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample*sample;
        const rms = Math.sqrt(sum/samples.length);
        level = rms > .55 ? '声音过大' : rms > .008 ? '已检测到声音' : '声音较轻';
        if (rms > .008) lastSound = now;
        if (job.auto && lastSound && now-lastSound>1050) return finish(job);
        if (job.auto && !lastSound && elapsed>5500) {
          return cancel('未检测到明显声音。请检查输入设备，或用「直接录音」练轻声。');
        }
      }
      ui('level').textContent = `${(elapsed/1000).toFixed(1)} / ${limit} 秒 · ${level}`;
    },40);
  }
  async function record(auto, job) {
    if (!supported || task !== job || !dialog.open) return;
    job.phase = 'request';
    render('正在申请麦克风权限，请在浏览器中允许。');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:device.value ? {deviceId:{exact:device.value}} : true});
      if (task !== job || !dialog.open || document.hidden) {
        stream.getTracks().forEach(t=>t.stop());
        return fail(job,'录音已取消。');
      }
      job.stream = stream;
      job.auto = auto;
      devices();
      const chunks = [];
      const recorder = job.recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e=>{ if (task === job && e.data.size) chunks.push(e.data); };
      recorder.onerror = () => fail(job,'录音失败，请检查麦克风后重试。');
      stream.getAudioTracks()[0].onended = ()=>fail(job,'麦克风已断开，请选择其他设备。');
      recorder.onstop = () => {
        if (job !== task) return;
        if (!chunks.length || !job.seconds || job.seconds<.15) return cancel('录音过短，未替换上一次录音。');
        const blob = new Blob(chunks,{type:chunks[0].type || recorder.mimeType});
        replaceTake({blob,seconds:job.seconds,created:Date.now(),target:target.url});
        cancel('已录好。可以对听、重录或保存。');
        if (auto) play('compare');
      };
      recorder.start();
      job.phase = 'recording';
      job.since = performance.now();
      render('正在录音，请跟读 '+target.name+'。');
      monitor(job);
    } catch (e) {
      const errors = {
        NotAllowedError:'麦克风权限被拒绝。请在地址栏的权限设置和系统隐私设置中允许麦克风。',
        NotFoundError:'没有找到麦克风，请连接后重试。',
        NotReadableError:'麦克风不可用，请检查其他程序是否占用设备。',
        OverconstrainedError:'选中的设备已不可用，请改用系统默认设备。'
      };
      fail(job,errors[e.name] || '无法启动录音，请检查设备或换用新版 Edge / Chrome。');
    }
  }

  // 只有主动保存才写入 IndexedDB，列表按示范音频隔离。
  async function store(action, write = false) {
    if (!database) database = new Promise((resolve,reject)=>{
      const req = indexedDB.open('englishlab-voice',1);
      req.onupgradeneeded = ()=>{
        const table = req.result.createObjectStore('takes',{keyPath:'id',autoIncrement:true});
        table.createIndex('target','target');
      };
      req.onsuccess = ()=>resolve(req.result);
      req.onerror = ()=>reject(req.error);
    });
    const db = await database;
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('takes',write?'readwrite':'readonly');
      const req = action(tx.objectStore('takes'));
      tx.oncomplete = ()=>resolve(req.result);
      tx.onabort = ()=>reject(tx.error);
    });
  }
  async function history() {
    const item = target;
    const list = ui('list');
    list.replaceChildren();
    try {
      const records = await store(table=>table.index('target').getAll(item.url));
      if (item !== target) return;
      if (!records.length) list.textContent = '还没有保存过这项练习。';
      for (const rec of records.reverse()) {
        const row = document.createElement('div'); row.className = 'row';
        const label = document.createElement('small');
        label.textContent = `${new Date(rec.created).toLocaleString()} · ${rec.seconds.toFixed(1)} 秒`;
        const load = document.createElement('button'); load.textContent = '对听';
        load.onclick = ()=>{
          if (take && !take.id && !confirm('载入历史记录会替换未保存的录音，继续吗？')) return;
          replaceTake(rec); play('compare');
        };
        const remove = document.createElement('button'); remove.textContent = '删除';
        remove.onclick = async()=>{
          if (!confirm('删除这条本机录音？删除后无法恢复。')) return;
          try {
            await store(table=>table.delete(rec.id),true);
            if (item !== target) return;
            if (take?.id===rec.id) replaceTake(null);
            render('本机录音已删除。'); history();
          } catch { if (target===item) render('删除失败，请重试。'); }
        };
        row.append(label,load,remove); list.append(row);
      }
      render(status.textContent);
    } catch { if (target===item) list.textContent='浏览器不支持本地存储，仍可临时录音和对听。'; }
  }
  ui('save').onclick = async()=>{
    const item=target, {blob,seconds,created}=take;
    saving=true; render('保存中…');
    try {
      const id = await store(table=>table.add({target:item.url,blob,seconds,created}),true);
      if (target!==item) return;
      take.id=id;
      render('已保存，可在本项录音记录中对听。');
      history();
    } catch { if (target===item) render('保存失败，请检查浏览器存储权限和剩余空间。当前录音仍可试听。'); }
    finally { if (target===item) {saving=false;render(status.textContent);} }
  };
  ui('discard').onclick = ()=>{replaceTake(null);render('已移除当前试听。已保存的记录不会被删除。');};
  ui('reference').onclick = ()=>play('original');
  ui('compare').onclick = ()=>play('compare');
  ui('replay').onclick = ()=>play('mine');
  ui('auto').onclick = ()=>play('auto');
  ui('record').onclick = ()=>record(false,task={});
  stopButton.onclick = ()=>task?.phase==='recording' ? finish(task) : cancel();
  function close() {
    cancel(); replaceTake(null); target=null; saving=false;
    ui('list').replaceChildren(); ui('history').open=false;
    dialog.close();
    stopPlayback('已退出录音，可继续选择练习内容。');
  }
  ui('close').onclick = close;
  dialog.oncancel = e=>{e.preventDefault();close();};
  window.addEventListener('pagehide',()=>{if (dialog.open) close();});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && task) cancel('已切到后台，停止录音和播放。');
  });
  function button(name,url,source) {
    const b = document.createElement('button');
    b.className='mic-open'; b.textContent='我来跟读';
    b.setAttribute('aria-label','我来跟读 '+name);
    b.onclick = ()=>{
      stopPlayback('跟读窗口已打开，原播放队列已停止。');
      target={name,url,long:url.startsWith('audio/american-english-sounds/')};
      ui('name').textContent=name; ui('source').textContent=source;
      render(supported ? '先听示范，或直接开始录音。' : '当前环境无法录音。请使用新版 Edge / Chrome，在本地文件、localhost 或 HTTPS 中打开。');
      dialog.showModal();
      if (supported) devices();
      history();
    };
    return b;
  }
  return {button};
}
