// ==UserScript==
// @name         孤星破暗：存档工具
// @namespace    https://github.com/buzhidao10068/star-against-the-dark-tools
// @version      1.0.0
// @description  为《孤星破暗》提供可拖动的本地存档备份、导入、星尘和解锁编辑面板。
// @match        http://*/*
// @match        https://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const STORAGE_KEY = 'star-against-the-dark.save.v1';
  const ROOT_ID = 'satd-save-tool-root';
  if (window.top !== window.self || document.getElementById(ROOT_ID)) return;

  let save;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    save = JSON.parse(raw);
    if (!save || save.version !== 2 || !Array.isArray(save.unlocked)) return;
  } catch {
    return;
  }

  const styles = `
    #${ROOT_ID}{position:fixed;z-index:2147483647;right:18px;top:90px;width:310px;color:#eaf2ff;background:#111927;border:1px solid #62759a;border-radius:12px;box-shadow:0 12px 40px #0009;font:14px/1.45 system-ui,sans-serif}
    #${ROOT_ID} *{box-sizing:border-box} #${ROOT_ID} header{padding:10px 12px;background:#202d42;border-radius:12px 12px 0 0;cursor:move;display:flex;justify-content:space-between;align-items:center;user-select:none;font-weight:700}
    #${ROOT_ID} main{padding:12px;display:grid;gap:8px} #${ROOT_ID} button,#${ROOT_ID} input{font:inherit;color:inherit;background:#25344c;border:1px solid #536989;border-radius:7px;padding:7px 9px}
    #${ROOT_ID} button{cursor:pointer} #${ROOT_ID} button:hover{background:#354b6b} #${ROOT_ID} .row{display:flex;gap:7px} #${ROOT_ID} .row>*{flex:1;min-width:0}
    #${ROOT_ID} .note{font-size:12px;color:#b9c7dc} #${ROOT_ID} .close{background:transparent;border:0;padding:0 5px;font-size:20px}
  `;
  const style = document.createElement('style');
  style.textContent = styles;
  const root = document.createElement('section');
  root.id = ROOT_ID;
  root.innerHTML = `<header><span>✦ 孤星破暗 · 存档工具</span><button class="close" title="关闭面板">×</button></header>
    <main><div class="note">当前星尘：<strong data-dust></strong>　游玩局数：<strong data-runs></strong></div>
      <label>设置星尘<input data-dust-input type="number" min="0" step="1" style="width:100%"></label>
      <div class="row"><button data-set-dust>写入星尘</button><button data-unlock>解锁图鉴内容</button></div>
      <div class="row"><button data-achievements>解锁全部成就</button><button data-export>导出存档</button></div>
      <button data-import>从 JSON 文件导入存档</button><input data-file type="file" accept="application/json,.json" hidden>
      <button data-refresh>保存并刷新页面</button>
      <div class="note">操作前建议先导出备份。此工具修改本浏览器本地存档，不会改动服务器数据；解锁内容/成就可能在刷新后显示。面板可拖动。</div>
    </main>`;
  document.documentElement.append(style, root);

  const query = (selector) => root.querySelector(selector);
  const write = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  const refreshInfo = () => {
    query('[data-dust]').textContent = Number(save.dust || 0).toLocaleString();
    query('[data-runs]').textContent = String(save.stats?.runs ?? 0);
    query('[data-dust-input]').value = String(save.dust || 0);
  };
  const download = (data, filename) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  const unique = (items) => [...new Set(items)];

  query('.close').addEventListener('click', () => root.remove());
  query('[data-set-dust]').addEventListener('click', () => {
    const value = Number(query('[data-dust-input]').value);
    if (!Number.isSafeInteger(value) || value < 0) return alert('请输入 0 或更大的整数。');
    save.dust = value;
    write(); refreshInfo();
    alert('星尘已写入本地存档。');
  });
  query('[data-unlock]').addEventListener('click', () => {
    save.unlocked = unique([...(save.unlocked || []), 'sol','proxima','vega','sirius','vela','erebus','cinder','glacier','bastion','tempest','thorn','verdant','mirage','caldera','aegis','umbra','halo','beacon','leviathan','flare','lance','pulse','corona','seekers','prominence','comet','tidal','stellar_mass','dense_core','angular_momentum','tidal_force','stellar_wind','fusion_rate','fine_tuning','supercritical','roche_limit','half_life','wide_alignment','perihelion','slingshot','gas_accretion','iron_core','fusion_recycling','magnetosphere','solar_sail','surge_coils','gravity_well','accretion','serendipity','critical_mass','kepler_clockwork','retrograde_engine','tidal_harp','dyson_shell','hungry_dark','gamblers_nebula','starseed','twin_furnace','memory_palace','slingstone','aphelion','solar_forge','crossfire_sigil','serpent_scar','event_lens','supernova_seed','black_sunrise','tithe_of_light','lagrange_anchor','cold_fusion','time_dilation','pyroclasm','static_bloom','iron_rain','comet_tail','moonmother','glass_sun','phoenix_core','chorus_of_spheres','blue_supergiant','neutron_star','red_giant','binary_star','magnetar','quasar','pulsar']);
    write(); alert('可解锁内容已写入存档。刷新后查看。');
  });
  query('[data-achievements]').addEventListener('click', () => {
    const ids = ['ascension','astronomer','barely_singed','beyond_the_end','brief_candle','broken_circle','constellation','cut_threads','fifty_lights','first_hunger','full_orrery','giantkiller','glass_unbroken','held_breath','honed','last_light','line_of_fire','long_harvest','long_watch','metamorphosis','reaper_of_shadow','reliquary','sky_made_clean','small_system','stargazer','still_burning','ten_lights','three_crowns','three_hands','titan_bane','twin_fires','two_shadows','win_erebus','win_proxima','win_sirius','win_sol','win_vega','win_vela','worlds_alone'];
    save.achievements = { ...(save.achievements || {}) };
    for (const id of ids) save.achievements[id] ||= Date.now();
    write(); alert(`已将 ${ids.length} 项成就写入存档。`);
  });
  query('[data-export]').addEventListener('click', () => download(save, '孤星破暗-存档备份.json'));
  query('[data-import]').addEventListener('click', () => query('[data-file]').click());
  query('[data-file]').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      if (!imported || imported.version !== 2 || !Array.isArray(imported.unlocked)) throw new Error('存档格式或版本不兼容');
      if (!confirm('导入会覆盖当前浏览器中的游戏存档。建议先导出备份。继续吗？')) return;
      save = imported; write(); refreshInfo(); alert('存档已导入。刷新页面后生效。');
    } catch (error) { alert(`导入失败：${error.message}`); }
    finally { event.target.value = ''; }
  });
  query('[data-refresh]').addEventListener('click', () => { write(); location.reload(); });

  const header = root.querySelector('header');
  let drag;
  header.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    const rect = root.getBoundingClientRect();
    drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    header.setPointerCapture(event.pointerId);
  });
  header.addEventListener('pointermove', (event) => {
    if (!drag) return;
    root.style.left = `${Math.max(0, Math.min(innerWidth - root.offsetWidth, event.clientX - drag.x))}px`;
    root.style.top = `${Math.max(0, Math.min(innerHeight - 45, event.clientY - drag.y))}px`;
    root.style.right = 'auto';
  });
  header.addEventListener('pointerup', () => { drag = null; });
  refreshInfo();
})();
