(() => {
  const root = document.getElementById('app');

  const state = {
    room: 'desk', // desk | door
    inventory: [],
    noteRead: false,
    codeKnown: false,
    doorUnlocked: false,
    escaped: false,
    message: '目の前には机と鍵のかかったドアがある。'
  };

  const items = {
    note: {id:'note', name:'メモ', desc:'「星=5、月=2、太陽=9」 と書かれている。'},
    key: {id:'key', name:'小さな鍵', desc:'引き出しに使えそうだ。'},
  };

  function has(id){ return state.inventory.includes(id); }
  function add(id){ if (!has(id)) state.inventory.push(id); }
  function msg(s){ state.message=s; render(); }

  function render(){
    root.innerHTML = `
      <div class="card">
        <div class="row" style="justify-content:space-between">
          <div class="kpi">
            <span>場所: <b style="color:var(--text)">${state.room==='desk'?'机':'ドア'}</b></span>
            <span>状態: <b style="color:${state.escaped?'var(--good)':state.doorUnlocked?'var(--accent)':'var(--muted)'}">${state.escaped?'脱出成功':state.doorUnlocked?'解錠済み':'探索中'}</b></span>
          </div>
          <div class="row">
            <button id="btnReset">Restart</button>
          </div>
        </div>
        <hr/>
        <div class="row" style="align-items:flex-start">
          <div style="flex:1; min-width:260px">
            <h2 style="margin:0 0 6px 0; font-size:16px;">部屋</h2>
            <div class="note">${state.message}</div>
            <hr/>
            <div class="row">
              <button id="goDesk"${state.room==='desk'?' disabled':''}>机へ</button>
              <button id="goDoor"${state.room==='door'?' disabled':''}>ドアへ</button>
            </div>
          </div>

          <div style="flex:1; min-width:260px">
            <h2 style="margin:0 0 6px 0; font-size:16px;">操作</h2>
            <div id="actions" class="note"></div>
          </div>

          <div style="flex:1; min-width:260px">
            <h2 style="margin:0 0 6px 0; font-size:16px;">持ち物</h2>
            <div class="note">${state.inventory.length? state.inventory.map(id=>`・<b>${items[id].name}</b> — ${items[id].desc}`).join('<br>') : '（なし）'}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h2 style="margin:0 0 6px 0; font-size:16px;">ヒント</h2>
        <div class="note">
          ・机→引き出し→メモ→暗証番号 → ドアのテンキー<br>
          ・メモの「星/月/太陽」が数字に対応
        </div>
      </div>
    `;

    document.getElementById('btnReset').onclick = reset;
    document.getElementById('goDesk').onclick = ()=>{ state.room='desk'; msg('机の上には引き出しがある。'); };
    document.getElementById('goDoor').onclick = ()=>{ state.room='door'; msg('ドアにはテンキーが付いている。'); };

    const actions = document.getElementById('actions');
    actions.innerHTML = '';

    if (state.room==='desk'){
      const btnDrawer = document.createElement('button');
      btnDrawer.textContent = '引き出しを調べる';
      btnDrawer.onclick = ()=>{
        if (!has('key')){
          msg('引き出しは鍵がかかっている。どこかに鍵がありそうだ。');
        } else {
          msg('鍵で引き出しが開いた！中にメモがある。');
          add('note');
          render();
        }
      };

      const btnSearch = document.createElement('button');
      btnSearch.textContent='机の周りを探す';
      btnSearch.onclick = ()=>{
        if (!has('key')){
          add('key');
          msg('机の下から小さな鍵を見つけた。');
        } else {
          msg('机の周りにはもう何もなさそうだ。');
        }
      };

      const btnRead = document.createElement('button');
      btnRead.textContent='メモを読む';
      btnRead.disabled = !has('note');
      btnRead.onclick = ()=>{
        state.noteRead=true;
        state.codeKnown=true;
        msg('メモ: 「星=5、月=2、太陽=9」 … どうやら暗証番号に使うらしい。');
      };

      actions.appendChild(btnSearch);
      actions.appendChild(btnDrawer);
      actions.appendChild(btnRead);
    }

    if (state.room==='door'){
      const btnKeypad = document.createElement('button');
      btnKeypad.textContent='テンキーに入力する';
      btnKeypad.onclick = ()=>{

        ()=>{
        if (state.doorUnlocked){
          msg('ドアはすでに開いている。外へ出られる！');
          return;
        }
        const code = prompt('3桁の暗証番号を入力（ヒント：星/月/太陽）');
        if (code === null) return;
        if (code.trim() === '529'){
          state.doorUnlocked=true;
          msg('ピッ… 解錠！ドアが開いた。');
        } else {
          msg('ブー… 違うようだ。');
        }
      };

      const btnExit = document.createElement('button');
      btnExit.textContent='ドアを開けて出る';
      btnExit.disabled = !state.doorUnlocked || state.escaped;
      btnExit.onclick = ()=>{
        state.escaped=true;
        msg('外の光が差し込む。脱出成功！');
      };

      actions.appendChild(btnKeypad);
      actions.appendChild(btnExit);
    }
  }

  function reset(){
    state.room='desk';
    state.inventory=[];
    state.noteRead=false;
    state.codeKnown=false;
    state.doorUnlocked=false;
    state.escaped=false;
    state.message='目の前には机と鍵のかかったドアがある。';
    render();
  }

  reset();
})();
