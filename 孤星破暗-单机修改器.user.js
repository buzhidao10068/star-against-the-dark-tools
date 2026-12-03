// ==UserScript==
// @name         孤星破暗单机修改器
// @namespace    local.star-against-the-dark.mod
// @version      1.0.0
// @description  单机网页游戏辅助：无敌、治疗、经验升级、直接授予内容与星尘
// @match        https://antgames.ai/games/star-against-the-dark/dist/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  if (params.get('dev') !== '1' || params.get('admock') !== '1') {
    params.set('dev', '1');
    params.set('admock', '1');
    location.replace(`${location.pathname}?${params.toString()}${location.hash}`);
    return;
  }

  const style = document.createElement('style');
  style.textContent = `
    #satd-mod{position:fixed;z-index:999999;right:14px;top:14px;width:250px;padding:12px;
      color:#eef1f8;background:rgba(8,12,24,.96);border:1px solid rgba(255,210,122,.7);
      border-radius:10px;box-shadow:0 8px 36px #000a;font:13px/1.4 system-ui,sans-serif;user-select:text}
    #satd-mod *{box-sizing:border-box} #satd-mod header{display:flex;justify-content:space-between;
      align-items:center;margin-bottom:8px;color:#ffd27a;font-weight:700;cursor:grab;touch-action:none}
    #satd-mod header:active{cursor:grabbing} #satd-mod button,#satd-mod input,#satd-mod select{
      color:#eef1f8;background:#171d30;border:1px solid #46516b;border-radius:5px;padding:6px;font:inherit}
    #satd-mod button{cursor:pointer} #satd-mod button:hover{border-color:#ffd27a} #satd-mod .grid{display:grid;
      grid-template-columns:1fr 1fr;gap:6px;margin:7px 0} #satd-mod .row{display:flex;gap:5px;margin:6px 0}
    #satd-mod input,#satd-mod select{min-width:0;flex:1} #satd-mod small{display:block;color:#a3adc2;margin-top:7px}
    #satd-mod #satd-hide{padding:2px 7px} #satd-mod.collapsed{width:auto} #satd-mod.collapsed section{display:none}`;
  document.documentElement.appendChild(style);

  const panel = document.createElement('aside');
  panel.id = 'satd-mod';
  panel.innerHTML = `<header><span>孤星破暗 · 修改器</span><button id="satd-hide" title="收起">−</button></header>
    <section>
      <div class="grid"><button data-action="god">无敌：关闭</button><button data-action="heal">回满生命</button>
        <button data-action="level">触发升级选择</button><button data-action="nova">新星充满</button></div>
      <div class="row"><input id="satd-dust" type="number" value="9999" min="0"><button data-action="dust">增加星尘</button></div>
      <div class="row"><select id="satd-kind"><option value="body">行星</option><option value="weapon">恒星武器</option>
        <option value="passive">被动</option><option value="relic">遗物</option></select><input id="satd-id" value="cinder" placeholder="内容 ID"></div>
      <div class="row"><input id="satd-count" type="number" value="1" min="1" max="20"><button data-action="grant">直接授予 / 升级</button></div>
      <small id="satd-status">等待游戏初始化…</small>
    </section>`;
  document.body.appendChild(panel);

  const status = panel.querySelector('#satd-status');
  const godButton = panel.querySelector('[data-action="god"]');
  const hideButton = panel.querySelector('#satd-hide');
  const header = panel.querySelector('header');
  header.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) return;
    const rect = panel.getBoundingClientRect();
    const startX = event.clientX, startY = event.clientY;
    const offsetX = startX - rect.left, offsetY = startY - rect.top;
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.right = 'auto';
    header.setPointerCapture(event.pointerId);
    const move = moveEvent => {
      const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
      const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
      panel.style.left = `${Math.max(0, Math.min(maxLeft, moveEvent.clientX - offsetX))}px`;
      panel.style.top = `${Math.max(0, Math.min(maxTop, moveEvent.clientY - offsetY))}px`;
    };
    const stop = () => {
      header.removeEventListener('pointermove', move);
      header.removeEventListener('pointerup', stop);
      header.removeEventListener('pointercancel', stop);
    };
    header.addEventListener('pointermove', move);
    header.addEventListener('pointerup', stop);
    header.addEventListener('pointercancel', stop);
    event.preventDefault();
  });
  hideButton.onclick = () => {
    panel.classList.toggle('collapsed');
    hideButton.textContent = panel.classList.contains('collapsed') ? '+' : '−';
  };

  function game() { return window.__game || null; }
  function live() {
    const g = game();
    if (!g || !g.world || !g.world.player) return null;
    return g;
  }
  function feedback(text) {
    status.dataset.userMessage = '1';
    status.textContent = text;
    clearTimeout(feedback.timer);
    feedback.timer = setTimeout(() => { delete status.dataset.userMessage; }, 2600);
  }

  panel.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const g = live();
    if (!g) { feedback('游戏对局未开始，先进入一局再使用。'); return; }
    const w = g.world, player = w.player;
    try {
      switch (button.dataset.action) {
        case 'god':
          player.god = !player.god;
          godButton.textContent = `无敌：${player.god ? '开启' : '关闭'}`;
          feedback(player.god ? '无敌已开启。' : '无敌已关闭。');
          break;
        case 'heal':
          player.hp = player.stats.maxHp;
          player.alive = true;
          feedback(`生命已回满：${Math.ceil(player.hp)}。`);
          break;
        case 'nova':
          player.nova = 1;
          feedback('新星能量已充满。');
          break;
        case 'level':
          g.offer('levelup');
          feedback('已触发升级选择；请点击游戏内卡牌。');
          break;
        case 'dust': {
          const amount = Math.max(0, Math.floor(Number(panel.querySelector('#satd-dust').value) || 0));
          g.meta.save.dust += amount;
          g.meta.persist();
          feedback(`已增加 ${amount} 星尘，当前 ${g.meta.save.dust}。`);
          break;
        }
        case 'grant': {
          const kind = panel.querySelector('#satd-kind').value;
          const id = panel.querySelector('#satd-id').value.trim();
          const count = Math.max(1, Math.min(20, Math.floor(Number(panel.querySelector('#satd-count').value) || 1)));
          if (!id) { feedback('请填写内容 ID。'); break; }
          const ok = g.grant(kind, id, count);
          feedback(ok ? `已授予 ${kind}:${id} ×${count}。` : `授予失败：检查类型和 ID（${kind}:${id}）。`);
          break;
        }
      }
    } catch (error) {
      feedback(`操作失败：${error && error.message ? error.message : error}`);
    }
  });

  setInterval(() => {
    const g = live();
    if (!g) return;
    const s = g.state();
    if (!status.dataset.userMessage) status.textContent = `${s.phase || s.mode} · Lv.${s.level} · HP ${Math.ceil(s.hp)} · 敌人 ${s.enemies}`;
    godButton.textContent = `无敌：${g.world.player.god ? '开启' : '关闭'}`;
  }, 700);
})();
