// ==UserScript==
// @name         孤星破暗：单机修改器
// @namespace    https://github.com/buzhidao10068/star-against-the-dark-tools
// @version      1.0.0
// @description  本地单机存档修改面板：星尘、天文台、恒星与图鉴解锁、成就和存档管理。
// @match        http://*/*
// @match        https://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const SAVE_KEY = 'star-against-the-dark.save.v1';
  const ROOT_ID = 'satd-modifier-v100';
  if (window.top !== window.self || document.getElementById(ROOT_ID)) return;

  let save;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    save = JSON.parse(raw);
    if (save?.version !== 2 || !Array.isArray(save.unlocked)) return;
  } catch { return; }

  const ALL_IDS = `sol proxima vega sirius vela erebus cinder glacier bastion tempest thorn verdant mirage caldera aegis umbra halo beacon leviathan flare lance pulse corona seekers prominence comet tidal stellar_mass dense_core angular_momentum tidal_force stellar_wind fusion_rate fine_tuning supercritical roche_limit half_life wide_alignment perihelion slingshot gas_accretion iron_core fusion_recycling magnetosphere solar_sail surge_coils gravity_well accretion serendipity critical_mass kepler_clockwork retrograde_engine tidal_harp dyson_shell hungry_dark gamblers_nebula starseed twin_furnace memory_palace slingstone aphelion solar_forge crossfire_sigil serpent_scar event_lens supernova_seed black_sunrise tithe_of_light lagrange_anchor cold_fusion time_dilation pyroclasm static_bloom iron_rain comet_tail moonmother glass_sun phoenix_core chorus_of_spheres blue_supergiant neutron_star red_giant binary_star magnetar quasar pulsar`.split(' ');
  const ACHIEVEMENTS = `ascension astronomer barely_singed beyond_the_end brief_candle broken_circle constellation cut_threads fifty_lights first_hunger full_orrery giantkiller glass_unbroken held_breath honed last_light line_of_fire long_harvest long_watch metamorphosis reaper_of_shadow reliquary sky_made_clean small_system stargazer still_burning ten_lights three_crowns three_hands titan_bane twin_fires two_shadows win_erebus win_proxima win_sirius win_sol win_vega win_vela worlds_alone`.split(' ');
  const UPGRADES = { vitality: 5, radiance: 5, renewal: 3, mantle: 1, momentum: 3, quickening: 3, worldsmith: 5, cadence: 3, stature: 3, overflow: 3, keen_light: 3, concord: 5, latitude: 3, insight: 5, attraction: 3, prospecting: 5, kind_stars: 5, skip: 2, banish: 3, reroll: 3, rekindle: 1 };

  const style = document.createElement('style');
  style.textContent = `#${ROOT_ID}{position:fixed;z-index:2147483647;right:16px;top:100px;width:320px;color:#ecf5ff;background:#101927;border:1px solid #6883aa;border-radius:12px;box-shadow:0 14px 45px #000a;font:14px/1.45 system-ui,sans-serif}#${ROOT_ID} *{box-sizing:border-box}#${ROOT_ID} header{cursor:move;user-select:none;background:#243550;padding:10px 12px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;font-weight:700}#${ROOT_ID} main{padding:12px;display:grid;gap:8px}#${ROOT_ID} button,#${ROOT_ID} input{color:inherit;font:inherit;background:#263a57;border:1px solid #526c91;border-radius:7px;padding:7px 9px}#${ROOT_ID} button{cursor:pointer}#${ROOT_ID} button:hover{background:#38547a}#${ROOT_ID} .grid{display:grid;grid-template-columns:1fr 1fr;gap:7px}#${ROOT_ID} .note{font-size:12px;color:#b9cbe2}#${ROOT_ID} .close{background:none;border:0;font-size:20px;padding:0 4px}`;
  const panel = document.createElement('section');
  panel.id = ROOT_ID;
  panel.innerHTML = `<header><span>✦ 孤星破暗 · 单机修改器 1.0.0</span><button class="close" title="关闭">×</button></header><main>
    <div class="note">本地存档 · 星尘 <b data-dust></b> · 已解锁 <b data-unlocked></b> 项</div>
    <label>设置星尘<input data-amount type="number" min="0" step="1" style="width:100%"></label>
    <div class="grid"><button data-dust-set>写入星尘</button><button data-dust-max>星尘 +999999</button>
      <button data-stars>解锁全部恒星</button><button data-unlock>全内容解锁</button>
      <button data-observatory>天文台全满</button><button data-achievements>解锁全部成就</button>
      <button data-export>导出存档</button><button data-import>导入存档</button></div>
    <input data-file type="file" accept="application/json,.json" hidden>
    <button data-save>保存并刷新</button>
    <div class="note">面板可拖动。先导出备份再修改。仅编辑本浏览器本地存档；天文台、解锁与成就变更在刷新后生效。战斗内无敌/即时升级不属于本版功能。</div>
  </main>`;
  document.documentElement.append(style, panel);

  const q = (selector) => panel.querySelector(selector);
  const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const show = () => {
    q('[data-dust]').textContent = Number(save.dust || 0).toLocaleString();
    q('[data-unlocked]').textContent = String(save.unlocked.length);
    q('[data-amount]').value = String(save.dust || 0);
  };
  const mergeUnique = (old, incoming) => [...new Set([...(old || []), ...incoming])];
  const askRefresh = () => { persist(); show(); alert('已写入本地存档，请点击“保存并刷新”应用。'); };

  q('.close').onclick = () => panel.remove();
  q('[data-dust-set]').onclick = () => {
    const n = Number(q('[data-amount]').value);
    if (!Number.isSafeInteger(n) || n < 0) return alert('请输入不小于 0 的整数。');
    save.dust = n; askRefresh();
  };
  q('[data-dust-max]').onclick = () => { save.dust = (Number(save.dust) || 0) + 999999; askRefresh(); };
  q('[data-stars]').onclick = () => { save.unlocked = mergeUnique(save.unlocked, ['sol','proxima','vega','sirius','vela','erebus']); askRefresh(); };
  q('[data-unlock]').onclick = () => { save.unlocked = mergeUnique(save.unlocked, ALL_IDS); save.seen = mergeUnique(save.seen, ALL_IDS); askRefresh(); };
  q('[data-observatory]').onclick = () => { save.upgrades = { ...(save.upgrades || {}), ...UPGRADES }; askRefresh(); };
  q('[data-achievements]').onclick = () => {
    save.achievements = { ...(save.achievements || {}) };
    for (const id of ACHIEVEMENTS) save.achievements[id] ||= Date.now();
    askRefresh();
  };
  q('[data-export]').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = '孤星破暗-存档备份.json'; a.click(); URL.revokeObjectURL(url);
  };
  q('[data-import]').onclick = () => q('[data-file]').click();
  q('[data-file]').onchange = async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data?.version !== 2 || !Array.isArray(data.unlocked)) throw new Error('存档版本不兼容');
      if (!confirm('导入将覆盖当前存档，建议先导出备份。继续？')) return;
      save = data; persist(); show(); alert('导入完成，请刷新页面应用。');
    } catch (error) { alert(`导入失败：${error.message}`); }
    finally { event.target.value = ''; }
  };
  q('[data-save]').onclick = () => { persist(); location.reload(); };

  let drag = null;
  const header = panel.querySelector('header');
  header.onpointerdown = (event) => {
    if (event.target.closest('button')) return;
    const rect = panel.getBoundingClientRect(); drag = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    header.setPointerCapture(event.pointerId);
  };
  header.onpointermove = (event) => {
    if (!drag) return;
    panel.style.left = `${Math.max(0, Math.min(innerWidth - panel.offsetWidth, event.clientX - drag.x))}px`;
    panel.style.top = `${Math.max(0, Math.min(innerHeight - 40, event.clientY - drag.y))}px`;
    panel.style.right = 'auto';
  };
  header.onpointerup = () => { drag = null; };
  show();
})();
