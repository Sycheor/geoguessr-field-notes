/* Local profiles for the hosted (non-Claude) copy of the site.
   Each profile keeps its own progress in this browser; export/import moves it between devices.
   Inside Claude the page uses the Claude account instead, so this stays off. */
(function () {
  var inClaude = !!(window.claude && window.claude.use);
  var LS = 'gfn.profiles', OWNER = 'advik';
  function rd(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var st = rd(LS, null) || { list: [], current: null };
  function cur() { for (var i = 0; i < st.list.length; i++) if (st.list[i].id === st.current) return st.list[i]; return null; }
  function persist() { wr(LS, st); }
  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function create(name) { var p = { id: newId(), name: String(name).trim().slice(0, 30) || 'Player', created: Date.now() }; st.list.push(p); st.current = p.id; persist(); return p; }
  function key(k) { var p = cur(); return 'gfn.p.' + (p ? p.id : 'guest') + '.' + k; }
  function keysOf(id) { var out = [], pre = 'gfn.p.' + id + '.'; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(pre) === 0) out.push(k.slice(pre.length)); } } catch (e) {} return out; }

  var Profile = {
    enabled: !inClaude,
    name: function () { var p = cur(); return p ? p.name : 'Guest'; },
    isOwner: function () { var p = cur(); return !!p && p.name.trim().toLowerCase() === OWNER; },
    key: key,
    get: function (k, d) { return rd(key(k), d); },
    set: function (k, v) { return wr(key(k), v); },
    ready: function () { return !!cur(); }
  };
  window.Profile = Profile;
  if (inClaude) return;

  /* ---------- UI: a chip that opens a small dialog ---------- */
  var css = '.pf-chip{display:inline-flex;align-items:center;gap:8px;font:600 13.5px system-ui,sans-serif;color:inherit;background:transparent;border:1.5px solid currentColor;border-radius:999px;padding:5px 12px 5px 6px;min-height:36px;cursor:pointer;opacity:.9}'
    + '.pf-chip i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 12px system-ui;font-style:normal;color:#fff}'
    + '.pf-back{position:fixed;inset:0;z-index:1000;background:rgba(10,16,22,.55);display:grid;place-items:center;padding:16px}'
    + '.pf-box{grid-template-columns:minmax(0,1fr);width:min(440px,100%);max-height:90vh;overflow:auto;background:#fff;color:#1b2433;border-radius:18px;padding:22px;display:grid;gap:14px;font:15px/1.5 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.3)}'
    + '.pf-box h2{margin:0;font-size:22px}.pf-box p{margin:0;color:#5e6a7d;font-size:14px}'
    + '.pf-list{display:grid;gap:6px}.pf-row{display:flex;align-items:center;gap:10px;border:1.5px solid #dde3eb;border-radius:12px;padding:8px 10px}'
    + '.pf-row.on{border-color:#1e7566;background:rgba(30,117,102,.08)}.pf-row b{flex:1}'
    + '.pf-row button,.pf-act button,.pf-act label{font:600 13px system-ui;border-radius:999px;border:1.5px solid #dde3eb;background:#fff;color:#1b2433;padding:6px 12px;min-height:34px;cursor:pointer}'
    + '.pf-act{display:flex;flex-wrap:wrap;gap:8px}.pf-act .p{background:#1e7566;border-color:#1e7566;color:#fff}'
    + '.pf-new{display:flex;gap:8px}.pf-new input{flex:1;min-width:0;width:0;font:16px system-ui;padding:8px 10px;border:1.5px solid #dde3eb;border-radius:10px}'
    + '.pf-msg{font-size:13.5px;color:#1e7566;min-height:1.2em}.pf-msg.err{color:#d1495b}'
    + '.pf-box button:focus-visible,.pf-box input:focus-visible,.pf-chip:focus-visible{outline:2px solid #1e7566;outline-offset:2px}'
    + '@media (prefers-color-scheme: dark){.pf-box{background:#151e29;color:#e7ecf2}.pf-box p{color:#95a1b2}.pf-row{border-color:#283444}.pf-row button,.pf-act button,.pf-act label{background:#151e29;color:#e7ecf2;border-color:#283444}.pf-new input{background:#0e141c;color:#e7ecf2;border-color:#283444}}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var HUES = ['#1e7566', '#c4372b', '#2a63b8', '#8e2a5c', '#b7791f', '#2f7d4a'];
  function hue(p) { var h = 0; for (var i = 0; i < p.id.length; i++) h = (h * 31 + p.id.charCodeAt(i)) >>> 0; return HUES[h % HUES.length]; }
  function E(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function chip() {
    var b = E('button', 'pf-chip'); b.type = 'button'; var p = cur();
    var i = E('i', '', (p ? p.name : '?').charAt(0).toUpperCase()); i.style.background = p ? hue(p) : '#8e98a6';
    b.appendChild(i); b.appendChild(E('span', '', p ? p.name : 'Choose profile'));
    b.title = 'Profile: whose progress you are saving'; b.onclick = function () { open(false); };
    return b;
  }
  Profile.mount = function (host) { if (!host) return; host.textContent = ''; host.appendChild(chip()); };

  function open(first) {
    var back = E('div', 'pf-back'), box = E('div', 'pf-box'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    back.appendChild(box);
    var close = function () { back.remove(); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape' && !first) close(); };
    document.addEventListener('keydown', onKey);
    if (!first) back.addEventListener('click', function (e) { if (e.target === back) close(); });
    function draw() {
      box.textContent = '';
      box.appendChild(E('h2', '', first ? 'Who’s playing?' : 'Profiles'));
      box.appendChild(E('p', '', 'Each profile keeps its own drill progress in this browser. To carry it to another device, export it there and import it here.'));
      if (st.list.length) {
        var list = E('div', 'pf-list');
        st.list.forEach(function (p) {
          var r = E('div', 'pf-row' + (p.id === st.current ? ' on' : ''));
          var i = E('i', '', p.name.charAt(0).toUpperCase()); i.style.cssText = 'width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 12px system-ui;font-style:normal;background:' + hue(p);
          r.appendChild(i); r.appendChild(E('b', '', p.name));
          if (p.id !== st.current) { var u = E('button', '', 'Use'); u.type = 'button'; u.onclick = function () { st.current = p.id; persist(); location.reload(); }; r.appendChild(u); }
          else r.appendChild(E('span', '', 'Playing'));
          list.appendChild(r);
        });
        box.appendChild(list);
      }
      var nw = E('div', 'pf-new'), inp = E('input'); inp.placeholder = st.list.length ? 'New profile name' : 'Your name'; inp.maxLength = 30; inp.setAttribute('aria-label', 'Profile name');
      var add = E('button', '', st.list.length ? 'Add' : 'Start'); add.type = 'button'; add.className = 'p';
      add.style.cssText = 'font:600 14px system-ui;border-radius:999px;border:0;background:#1e7566;color:#fff;padding:8px 16px;cursor:pointer';
      var go = function () { if (!inp.value.trim()) { inp.focus(); return; } create(inp.value); location.reload(); };
      add.onclick = go; inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      nw.appendChild(inp); nw.appendChild(add); box.appendChild(nw);
      var msg = E('div', 'pf-msg');
      if (cur()) {
        var act = E('div', 'pf-act');
        var ex = E('button', '', 'Export progress'); ex.type = 'button'; ex.onclick = function () { exportP(msg); }; act.appendChild(ex);
        var lb = E('label', '', 'Import progress'), fi = E('input'); fi.type = 'file'; fi.accept = 'application/json,.json'; fi.hidden = true;
        fi.onchange = function () { if (fi.files[0]) importP(fi.files[0], msg); fi.value = ''; }; lb.appendChild(fi); act.appendChild(lb);
        var rn = E('button', '', 'Rename'); rn.type = 'button'; rn.onclick = function () { if (inp.value.trim()) { cur().name = inp.value.trim().slice(0, 30); persist(); location.reload(); } else { msg.className = 'pf-msg'; msg.textContent = 'Type the new name in the box above, then press Rename.'; inp.focus(); } }; act.appendChild(rn);
        var del = E('button', '', 'Delete this profile'); del.type = 'button'; var armed = false;
        del.onclick = function () {
          if (!armed) { armed = true; del.textContent = 'Tap again: deletes its progress'; msg.className = 'pf-msg err'; msg.textContent = 'This removes ' + cur().name + '’s progress from this browser. Export first if you want to keep it.'; return; }
          var id = st.current; keysOf(id).forEach(function (k) { try { localStorage.removeItem('gfn.p.' + id + '.' + k); } catch (e) {} });
          st.list = st.list.filter(function (p) { return p.id !== id; }); st.current = st.list.length ? st.list[0].id : null; persist(); location.reload();
        };
        act.appendChild(del);
        if (!first) { var cl = E('button', '', 'Close'); cl.type = 'button'; cl.onclick = close; act.appendChild(cl); }
        box.appendChild(act);
      }
      box.appendChild(msg);
      setTimeout(function () { inp.focus(); }, 30);
    }
    draw(); document.body.appendChild(back);
  }
  function exportP(msg) {
    var p = cur(), data = {}; keysOf(p.id).forEach(function (k) { data[k] = rd('gfn.p.' + p.id + '.' + k, null); });
    var d = new Date(), name = 'geoguessr-progress-' + p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + d.toISOString().slice(0, 10) + '.json';
    var url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'geoguessr-field-notes', v: 1, name: p.name, saved: Date.now(), data: data })], { type: 'application/json' }));
    var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    msg.className = 'pf-msg'; msg.textContent = 'Saved ' + name + ' to your downloads.';
  }
  function importP(file, msg) {
    file.text().then(function (t) {
      var d = JSON.parse(t), p = cur();
      if (d && d.app === 'geoguessr-field-notes' && d.data) { Object.keys(d.data).forEach(function (k) { wr('gfn.p.' + p.id + '.' + k, d.data[k]); }); }
      else if (d && d.app === 'atlas-drill' && d.p) { var o = rd(key('ad.p'), {}); for (var k in d.p) if (!o[k] || d.p[k][2] > o[k][2]) o[k] = d.p[k]; wr(key('ad.p'), o); if (d.c) wr(key('ad.c'), Object.assign(rd(key('ad.c'), {}), d.c)); }
      else throw 0;
      msg.className = 'pf-msg'; msg.textContent = 'Loaded into ' + p.name + '. Reloading…'; setTimeout(function () { location.reload(); }, 700);
    }).catch(function () { msg.className = 'pf-msg err'; msg.textContent = 'That file isn’t a progress file from this site or Atlas Drill.'; });
  }
  Profile.open = function () { open(false); };
  if (!cur()) { var ask = function () { open(true); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ask); else ask(); }
})();
