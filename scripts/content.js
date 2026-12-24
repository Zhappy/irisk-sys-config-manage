/* 页面内容层：只写业务视图与交互，不包含框架骨架。
   页面：projects 项目管理 / project 项目详情 / config 配置内容查看 / upload 上传与差异预览
         result 执行结果 / imports 导入记录 */
(function () {
  const M = () => window.MOCK;
  const esc = s => UI.esc(s == null ? '' : s);
  const icon = (n, s) => UI.icon(n, s);

  /* ---------- 可复用片段 ---------- */
  function head(title, desc, actions) {
    return `<div class="page-head">
      <div class="page-head-l"><h1 class="page-title">${title}</h1>${desc ? `<p class="page-sub">${desc}</p>` : ''}</div>
      <div class="page-actions">${actions || ''}</div>
    </div>`;
  }
  function table(heads, rows, opts) {
    return `<div class="table-wrap"><table class="table ${opts && opts.cls ? opts.cls : ''}"${opts && opts.minW ? ` style="min-width:${opts.minW}"` : ''}>
      <thead><tr>${heads.map(h => `<th${h.w ? ` style="width:${h.w}"` : ''}>${h.text}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>${(opts && opts.foot) || ''}`;
  }
  function foot(total) {
    return `<div class="table-foot"><span class="muted">共 ${total} 条记录</span>
      <div class="pager"><button class="pg" disabled>${icon('chevron-left', 14)}</button>
      <button class="pg on">1</button><button class="pg">2</button>
      <button class="pg">${icon('chevron-right', 14)}</button></div></div>`;
  }
  function loading(btn, done, ms) {
    if (!btn || btn._loading) return;
    btn._loading = true;
    const old = btn.innerHTML;
    btn.classList.add('is-loading');
    btn.innerHTML = `<span class="spin"></span>${btn.dataset.loadingText || '处理中'}`;
    setTimeout(() => { btn._loading = false; btn.classList.remove('is-loading'); btn.innerHTML = old; done && done(); }, ms == null ? 700 : ms);
  }
  const TAGS = { '已上线': 'green', '启用': 'green', '成功': 'green', '导入成功': 'green', '导入中': 'blue', '进行中': 'blue',
    '停用': 'red', '失败': 'red', '导入失败': 'red', '部分失败': 'orange', '待确认': 'orange', '待检测': 'gray', '检测中': 'blue',
    '待同步': 'orange', '配置中': 'gray', '未上线': 'orange', '已回滚': 'orange', '处理成功': 'green' };
  function tag(s, extra) { return `<span class="tag ${TAGS[s] || 'gray'} ${extra || ''}">${esc(s)}</span>`; }
  function diffTag(t) {
    const map = { add: ['新增', 'green'], mod: ['修改', 'orange'], same: ['不变', 'gray'], del: ['删除', 'red'], blocked: ['不可更新', 'red'] };
    const m = map[t] || map.same;
    return `<span class="tag ${m[1]}">${m[0]}</span>`;
  }
  function seg(items, on, act) {
    return `<div class="seg" data-seg="${act}">${items.map(i => `<button class="${i.k === on ? 'on' : ''}" data-v="${i.k}">${i.t}</button>`).join('')}</div>`;
  }
  function bindSeg(root, act, fn) {
    root.querySelectorAll(`[data-seg="${act}"] button`).forEach(b => b.addEventListener('click', () => {
      b.parentElement.querySelectorAll('button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); fn(b.dataset.v);
    }));
  }
  /* 页签切换（作用域内：一个 [data-tabs] + 多个 [data-panel]） */
  function bindTabs(root) {
    root.querySelectorAll('[data-tabs] .tab').forEach(t => t.addEventListener('click', () => {
      root.querySelectorAll('[data-tabs] .tab').forEach(x => x.classList.remove('on'));
      t.classList.add('on');
      root.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== t.dataset.t);
    }));
  }
  /* 元数据列表（项目详情 / 配置管理 / 配置明细共用） */
  function metaListHTML(list) {
    return `<div class="meta-list">${list.map(m => `<div class="meta-row">
      <div class="meta-name"><b>${esc(m.name)}</b><span class="mono">${esc(m.table)}</span></div>
      <div class="meta-val">${m.value ? esc(m.value) : '<span class="meta-blank">—</span>'}</div>
      <div class="meta-op">${m.detail ? `<a class="link" data-meta="${esc(m.table)}">详情 ${icon('chevron-right', 13)}</a>` : ''}</div>
    </div>`).join('')}</div>`;
  }
  /* 元数据「详情」弹窗 */
  function bindMetaDetail(scope) {
    scope.querySelectorAll('[data-meta]').forEach(a => a.addEventListener('click', () => {
      const m = M().project.metadata.find(x => x.table === a.dataset.meta);
      if (!m) return;
      UI.modal({
        title: `${m.name}（${m.table}）`, width: 'lg', footer: null,
        body: `<div class="alert info">${icon('info', 15)}<div><b>初始化表明细</b>
          <p>此处展示该表在部署系统中的实际配置项（字段、取值与条目数），以系统实际数据为准，原型不模拟具体内容。元数据只允许新增、不允许删除。</p></div></div>`
      });
    }));
  }
  /* 标签列表（项目详情 / 配置管理 / 配置明细共用） */
  function tagTable(rows) {
    return table([{ text: '一级标签' }, { text: '二级标签' }, { text: '标签名称' }, { text: '标签可见性', w: '110px' }, { text: '适用范围', w: '220px' }],
      rows.map(r => `<tr>
      <td>${esc(r.l1)}</td><td>${esc(r.l2)}</td>
      <td><b>${esc(r.name)}</b><span class="mono">（${esc(r.code)}）</span></td>
      <td><span class="chip ${r.visible ? 'green' : 'gray'}">${r.visible ? '可见' : '不可见'}</span></td>
      <td>${esc(r.level)} - ${esc(r.scope)}</td></tr>`).join(''));
  }

  /* ============================================================
     1. 项目管理
     ============================================================ */
  function projects() {
    const d = M().projects;
    const rows = d.rows.map(p => `<tr data-prj data-name="${esc(p.name)}">
      <td class="mono">${esc(p.id)}</td><td><b>${esc(p.name)}</b></td>
      <td><div class="chip-row">${p.bizTypes.map(t => `<span class="chip blue">${esc(t)}</span>`).join('')}</div></td>
      <td><a class="link" href="views/project.html">查看详情 ${icon('chevron-right', 13)}</a></td></tr>`).join('');
    return head('项目管理', '', `<button class="btn primary" data-act="new">${icon('plus', 15)} 新建项目</button>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head">
            <div class="card-title">项目列表</div>
            <div class="card-tools"><span class="muted" data-count>共 ${d.rows.length} 个项目</span></div>
          </div>
          <div class="card-body">
            <div class="list-toolbar">
              <div class="search-bar">${icon('search', 15)}<input placeholder="按项目名称搜索" data-q></div>
            </div>
            ${table([
              { text: '项目编号', w: '170px' }, { text: '项目名称' }, { text: '业务类型' }, { text: '操作', w: '110px' }
            ], rows + `<tr data-empty hidden><td colspan="4" class="empty-cell">没有匹配的项目</td></tr>`, { foot: foot(d.rows.length) })}
          </div>
        </div>
      </div>`;
  }
  function mountProjects(root) {
    root.querySelector('[data-act="new"]').addEventListener('click', () => UI.modal({
      title: '新建私有化项目', width: 'md', okText: '创建项目',
      body: `<div class="form">
        <label class="field"><span>项目名称</span><input data-name placeholder="例如：海外社交娱乐"></label>
        <div class="field"><span>支持的业务类型</span>
          <div class="check-grid">${['Android', 'iOS', 'Web', '小程序', 'HarmonyOS'].map(t => `<label class="chk"><input type="checkbox" ${t === 'Android' || t === 'iOS' ? 'checked' : ''}> ${t}</label>`).join('')}</div>
        </div>
        <label class="field"><span>项目说明</span><textarea rows="3" placeholder="简述项目业务场景与风控诉求"></textarea></label>
      </div>`,
      onOk: (ov) => {
        if (!ov.querySelector('[data-name]').value.trim()) { UI.toast('请填写项目名称', 'warning'); return; }
        UI.closeModal(); UI.toast('项目已创建，请前往详情页配置元数据与策略', 'success');
      }
    }));
    const q = root.querySelector('[data-q]'), count = root.querySelector('[data-count]'), empty = root.querySelector('[data-empty]');
    const filter = () => {
      const text = q.value.trim();
      let n = 0;
      root.querySelectorAll('tr[data-prj]').forEach(tr => {
        const hit = !text || tr.dataset.name.includes(text);
        tr.hidden = !hit; if (hit) n++;
      });
      empty.hidden = n > 0;
      count.textContent = `共 ${n} 个项目`;
    };
    q.addEventListener('input', filter);
    root.querySelectorAll('tr[data-prj]').forEach(tr => tr.addEventListener('click', () => location.href = 'views/project.html'));
  }

  /* ============================================================
     2. 项目详情（参照图1）
     ============================================================ */
  function project() {
    const d = M().project;
    const info = d.info.map(i => `<div><span>${esc(i.k)}</span><b>${esc(i.v)}</b></div>`).join('');
    const metaList = metaListHTML(d.metadata);
    const tagRows = tagTable(d.tagRows);
    return head('项目详情', '', `<a class="btn" href="../index.html">${icon('arrow-left', 15)} 返回列表</a>
        <button class="btn primary" data-act="gen">${icon('download', 15)} 生成配置文件</button>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head"><div class="card-title">项目信息</div></div>
          <div class="card-body"><div class="kv info-kv">${info}</div></div>
        </div>
        <div class="card" data-span="12">
          <div class="card-head"><div class="card-title">配置信息</div></div>
          <div class="card-body">
            <div class="tab-hints">
              <div class="tab-hint" data-hint="meta">${icon('info', 15)}<div><b>元数据</b>包含系统中的重要枚举信息，主要用于系统初始化，无需频繁更新。配置只允许新增、不允许删除。只需修改「业务类型元信息」，其余配置根据元信息自动生成。</div></div>
              <div class="tab-hint" data-hint="strategy" hidden>${icon('info', 15)}<div><b>策略</b>部署系统初始化时使用的通用策略，修改后在私有化系统中按增量更新。注意：同 code 的规则会被覆盖更新；私有化系统中多出的策略与规则将保留。</div></div>
              <div class="tab-hint" data-hint="tag" hidden>${icon('info', 15)}<div><b>标签</b>随「策略」配置自动调整，无需手动设置。</div></div>
            </div>
            <div class="tabs-row">
              <div class="tabs" data-tabs>
                <button class="tab on" data-t="meta">元数据</button>
                <button class="tab" data-t="strategy">策略</button>
                <button class="tab" data-t="tag">标签</button>
              </div>
              <button class="btn small" data-act="edit">${icon('settings', 14)} 修改配置</button>
            </div>
            <div data-panel="meta" class="pt-panel">${metaList}</div>
            <div data-panel="strategy" class="pt-panel" hidden>
              <div class="split">
                <div class="split-l"><div class="split-h">配置目录 ${icon('layers', 13)}</div>
                  ${treeFilterHTML()}
                  <div class="tree">${M().tree.map(n => treeNode(n, 0)).join('')}</div></div>
                <div class="split-r" data-detail></div>
              </div>
            </div>
            <div data-panel="tag" class="pt-panel" hidden>${tagRows}</div>
          </div>
        </div>
      </div>`;
  }
  function editMeta() {
    UI.modal({
      title: '修改配置 · 元数据', width: 'sm',
      body: `<div class="alert info" style="margin:0">${icon('info', 15)}<div><b>无需改动，沿用已有方式</b></div></div>`,
      footer: `<button class="btn primary" data-close>我知道了</button>`
    });
  }
  function editStrategy() {
    const DET = ['指标', '预处理', '名单匹配器'];
    const rows = [];
    const walk = (list, parent) => list.forEach(n => {
      const kind = n.type === '策略集' ? 'set' : n.type === '策略' ? 'strat'
        : DET.includes(n.type) ? 'det' : n.virtual ? 'group' : 'auto';
      const x = { n, kind, depth: parent ? parent.depth + 1 : 0, parent,
        set: n.type === '策略集' ? n : (parent ? parent.set : null),
        strat: n.type === '策略' ? n : (parent ? parent.strat : null),
        anc: parent ? [...parent.anc, parent.n.id] : [] };
      rows.push(x);
      if (n.children) walk(n.children, x);
    });
    walk(M().tree, null);
    const stratsOf = s => rows.filter(r => r.kind === 'strat' && r.set === s);
    const detsOf = s => rows.filter(r => r.kind === 'det' && r.set === s);
    const depsOfStrat = s => [...new Set(rows.filter(r => r.kind === 'auto' && r.strat === s && r.n.type === '规则' && Array.isArray(r.n.deps)).flatMap(r => r.n.deps))];
    const rowHTML = x => {
      const pad = `padding-left:${10 + x.depth * 20}px`;
      const caret = x.n.children && x.n.children.length
        ? `<button type="button" class="tree-caret chk-caret" data-caret="${x.n.id}" aria-label="展开 / 收起">${icon('chevron', 12)}</button>`
        : '<span class="tree-caret placeholder"></span>';
      const label = `<span class="tree-type">${esc(x.n.type)}</span><b>${esc(x.n.name)}</b><span class="mono">${esc(x.n.code || '')}</span>`;
      if (x.kind === 'group') return `<div class="chk chk-item chk-group" data-chk="${x.n.id}" data-anc="${x.anc.join(' ')}" style="${pad}">${caret}${icon('layers', 13)}${label}</div>`;
      if (x.kind === 'auto') return `<div class="chk chk-item chk-auto-row" data-chk="${x.n.id}" data-anc="${x.anc.join(' ')}" style="${pad}">${caret}${label}<span class="chk-auto">随策略</span></div>`;
      return `<label class="chk chk-item chk-${x.kind}" data-chk="${x.n.id}" data-anc="${x.anc.join(' ')}" style="${pad}">${caret}
        <input type="checkbox" data-chk-box="${x.n.id}"${x.kind === 'det' ? ' disabled' : ''}>${label}
        ${x.kind === 'set' ? `<span class="chk-meta">${esc(x.n.level)} · ${esc(x.n.scope)}</span>` : ''}
        ${x.kind === 'det' ? '<span class="chk-auto" data-det-note></span>' : ''}</label>`;
    };
    const body = `<div class="alert neutral" style="margin-bottom:12px">${icon('info', 15)}<div><b>选择策略</b>
      <p>勾选策略集将包含其下全部策略；勾选策略将包含其下全部规则集与规则。检测器无需手动勾选：所选策略的规则条件依赖某个检测器时，该检测器自动随策略包含。</p></div></div>
      ${treeFilterHTML()}
      <div class="chk-tree">${rows.map(rowHTML).join('')}</div>
      <div class="chk-foot"><span data-sel-count></span><span>共 ${rows.length} 个对象</span></div>`;
    UI.drawer({
      kicker: '项目配置', title: '修改配置 · 策略', width: 'xl',
      footer: `<button class="btn" data-close>取消</button><button class="btn primary" data-ok>保存配置</button>`,
      body,
      onMount: (ov) => {
        const box = id => ov.querySelector(`[data-chk-box="${id}"]`);
        const rowEl = id => ov.querySelector(`[data-chk="${id}"]`);
        const checked = id => { const b = box(id); return !!(b && b.checked); };
        const refresh = () => {
          /* 检测器：由所选策略的规则条件依赖推导，不参与人工勾选 */
          rows.filter(x => x.kind === 'set').forEach(s => {
            const need = new Map();
            stratsOf(s.n).filter(y => checked(y.n.id)).forEach(y => depsOfStrat(y.n).forEach(id => need.set(id, (need.get(id) || 0) + 1)));
            detsOf(s.n).forEach(d => {
              const b = box(d.n.id); if (!b) return;
              const on = need.has(d.n.id);
              b.checked = on;
              const el = rowEl(d.n.id);
              el.classList.toggle('off', !on);
              const note = el.querySelector('[data-det-note]');
              if (note) note.textContent = on ? `随策略自动包含 · 被 ${need.get(d.n.id)} 条规则依赖` : '无策略依赖 · 不包含';
            });
            /* 策略集勾选态仅由其下策略决定 */
            const ss = stratsOf(s.n), sb = box(s.n.id);
            const on = ss.filter(y => checked(y.n.id)).length;
            sb.checked = on > 0 && on === ss.length;
            sb.indeterminate = on > 0 && on < ss.length;
          });
          /* 规则集、规则随所属策略 */
          rows.filter(x => x.kind === 'auto').forEach(x => {
            const p = x.parent;
            const on = !!p && (p.kind === 'strat' ? checked(p.n.id) : !rowEl(p.n.id).classList.contains('off'));
            rowEl(x.n.id).classList.toggle('off', !on);
          });
          const n = k => rows.filter(x => x.kind === k && checked(x.n.id)).length;
          ov.querySelector('[data-sel-count]').textContent =
            `已选 ${n('set')} 个策略集 · ${n('strat')} 条策略 · 自动包含 ${n('det')} 个检测器`;
        };
        rows.forEach(x => {
          if (x.kind === 'set') {
            box(x.n.id).addEventListener('change', () => {
              stratsOf(x.n).forEach(y => { const c = box(y.n.id); if (c) c.checked = box(x.n.id).checked; });
              refresh();
            });
          } else if (x.kind === 'strat') {
            box(x.n.id).addEventListener('change', refresh);
          }
        });

        /* 检索（名称 / 适用层级 / 适用范围）+ 逐级展开收起 */
        const collapsed = new Set();
        const bar = ov.querySelector('[data-tree-filter]');
        const q = bar.querySelector('[data-tf-q]');
        const lv = bar.querySelector('[data-tf-level]');
        const sc = bar.querySelector('[data-tf-scope]');
        const cnt = bar.querySelector('[data-tf-count]');
        const reset = bar.querySelector('[data-tf-reset]');
        const fmap = new Map();
        const frows = rows.map(x => { const f = { el: rowEl(x.n.id), node: x.n, parent: null, set: x.set }; fmap.set(x, f); return f; });
        rows.forEach((x, i) => { frows[i].parent = x.parent ? fmap.get(x.parent) : null; });
        const applyView = () => {
          const text = q.value.trim().toLowerCase();
          const active = !!(text || lv.value || sc.value);
          if (active) collapsed.clear();
          filterTreeRows(frows, text, lv.value, sc.value);
          rows.forEach(x => {
            const el = rowEl(x.n.id);
            if (!el.hidden && x.anc.some(a => collapsed.has(a))) el.hidden = true;
            const c = ov.querySelector(`[data-caret="${x.n.id}"]`);
            if (c) c.classList.toggle('closed', collapsed.has(x.n.id));
          });
          reset.hidden = !active;
          const vis = rows.filter(x => !rowEl(x.n.id).hidden).length;
          cnt.textContent = `匹配 ${vis} / ${rows.length} 个对象`;
          cnt.classList.toggle('empty', !vis);
        };
        [q, lv, sc].forEach(el => el.addEventListener('input', applyView));
        q.addEventListener('search', applyView);
        reset.addEventListener('click', () => { q.value = ''; lv.value = ''; sc.value = ''; applyView(); });
        ov.querySelectorAll('[data-caret]').forEach(c => c.addEventListener('click', e => {
          e.preventDefault(); e.stopPropagation();
          const id = c.dataset.caret;
          if (collapsed.has(id)) collapsed.delete(id); else collapsed.add(id);
          applyView();
        }));
        applyView();

        /* 默认勾选项目当前已包含的策略 */
        rows.forEach(x => { const b = box(x.n.id); if (b && !b.disabled) b.checked = true; });
        refresh();
        ov.querySelector('[data-ok]').addEventListener('click', () => {
          const n = k => rows.filter(x => x.kind === k && checked(x.n.id)).length;
          if (!n('strat')) { UI.toast('请至少选择一条策略', 'warning'); return; }
          UI.closeDrawer();
          UI.toast(`策略配置已保存：${n('set')} 个策略集 · ${n('strat')} 条策略 · 自动包含 ${n('det')} 个检测器，请重新生成配置文件`, 'success');
        });
      }
    });
  }
  function mountProject(root) {
    root.querySelectorAll('[data-tabs] .tab').forEach(t => t.addEventListener('click', () => {
      root.querySelectorAll('[data-tabs] .tab').forEach(x => x.classList.remove('on'));
      t.classList.add('on');
      root.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== t.dataset.t);
      const edit = root.querySelector('[data-act="edit"]');
      edit.hidden = t.dataset.t === 'tag';
      edit.dataset.mode = t.dataset.t;
      root.querySelectorAll('[data-hint]').forEach(h => { h.hidden = h.dataset.hint !== t.dataset.t; });
    }));
    applyHashTab(root);
    const editBtn = root.querySelector('[data-act="edit"]');
    editBtn.dataset.mode = 'meta';
    editBtn.addEventListener('click', () => (editBtn.dataset.mode === 'strategy' ? editStrategy() : editMeta()));
    bindMetaDetail(root);
    const strategyPanel = root.querySelector('[data-panel="strategy"]');
    wireTree(strategyPanel, { noSource: true });
    root.querySelector('[data-act="gen"]').addEventListener('click', () => UI.confirm({
      title: '生成配置文件？', okText: '生成配置文件', width: 500,
      body: `将导出当前项目已启用的 <b>${M().project.metadata.length} 类元数据、5 条策略、5 个检测器、5 个标签</b>（检测器按规则条件依赖自动包含，标签随策略配置带出）。<br>配置文件可用于导入私有化系统，导入时会先与当前配置比对，确认后才会写入。`,
      onOk: () => setTimeout(() => UI.toast('配置文件 irisk-policy-overseas-social.zip 已生成（2.4 MB），已登记到配置文件中心', 'success'), 260)
    }));
  }

  /* ============================================================
     3. 配置内容查看（分层：策略集 / 检测器 / 策略 / 规则集 / 规则）
     ============================================================ */
  function treeNode(n, depth) {
    const has = n.children && n.children.length;
    const open = depth < 2 || n.id === 'ss1';
    return `<div class="tree-node" data-id="${n.id}" data-depth="${depth}">
      <button class="tree-item ${n.virtual ? 'virtual' : ''}" data-node="${n.id}" style="padding-left:${12 + depth * 16}px">
        ${has ? `<span class="tree-caret ${open ? '' : 'closed'}">${icon('chevron', 12)}</span>` : '<span class="tree-caret placeholder"></span>'}
        <span class="tree-type">${esc(n.type)}</span>
        <span class="tree-name">${esc(n.name)}</span>
        ${n.status ? `<span class="tree-dot ${TAGS[n.status] || 'gray'}"></span>` : ''}
      </button>
      ${has ? `<div class="tree-children" data-children="${n.id}" ${open ? '' : 'hidden'}>${n.children.map(c => treeNode(c, depth + 1)).join('')}</div>` : ''}
    </div>`;
  }
  function config() {
    const tree = M().tree;
    const tagRows = tagTable(M().project.tagRows);
    return head('配置管理', '',
        `<a class="btn" href="imports.html">${icon('list', 15)} 导入记录</a>
         <a class="btn primary" href="upload.html">${icon('download', 15)} 上传配置文件</a>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head"><div><div class="card-title">当前系统配置</div><div class="card-sub">最近导入 2026-12-08 10:32</div></div></div>
          <div class="card-body">
            <div class="tabs" data-tabs>
              <button class="tab on" data-t="meta">元数据</button>
              <button class="tab" data-t="strategy">策略</button>
              <button class="tab" data-t="tag">标签</button>
            </div>
            <div data-panel="meta" class="pt-panel">${metaListHTML(M().project.metadata)}</div>
            <div data-panel="strategy" class="pt-panel" hidden>
              <div class="split">
                <div class="split-l">
                  <div class="split-h">配置目录 ${icon('layers', 13)}</div>
                  ${treeFilterHTML()}
                  <div class="tree">${tree.map(n => treeNode(n, 0)).join('')}</div>
                </div>
                <div class="split-r" data-detail></div>
              </div>
            </div>
            <div data-panel="tag" class="pt-panel" hidden>${tagRows}</div>
          </div>
        </div>
      </div>`;
  }
  /* ---------- 策略集筛选：名称检索 + 适用层级 / 适用范围 ---------- */
  const SET_LEVELS = ['平台层', '业务层'];
  const SET_SCOPES = ['Web 端', 'App 端', '全端'];
  function treeFilterHTML() {
    return `<div class="tree-filter" data-tree-filter>
      <label class="tf-search">${icon('search', 14)}<input type="search" data-tf-q placeholder="搜索策略集 / 策略 / 规则名称"></label>
      <div class="tf-row">
        <select data-tf-level aria-label="适用层级"><option value="">适用层级：全部</option>${SET_LEVELS.map(x => `<option>${x}</option>`).join('')}</select>
        <select data-tf-scope aria-label="适用范围"><option value="">适用范围：全部</option>${SET_SCOPES.map(x => `<option>${x}</option>`).join('')}</select>
      </div>
      <div class="tf-count"><span data-tf-count></span><a class="link" data-tf-reset hidden>重置</a></div>
    </div>`;
  }
  // rows: [{ el, node, parent, set }]
  function filterTreeRows(rows, text, level, scope) {
    const hit = r => !!(text && r.node.name.toLowerCase().includes(text));
    const ancHit = r => { for (let p = r.parent; p; p = p.parent) if (hit(p)) return true; return false; };
    const descHit = n => !!text && (n.children || []).some(c => c.name.toLowerCase().includes(text) || descHit(c));
    let visible = 0, hits = 0, sets = 0;
    rows.forEach(r => {
      const attrOk = r.set ? ((!level || r.set.level === level) && (!scope || r.set.scope === scope)) : true;
      const keep = attrOk && (!text || hit(r) || ancHit(r) || descHit(r.node));
      r.el.hidden = !keep;
      r.el.classList.toggle('hit', hit(r));
      if (keep) { visible++; if (r.node.type === '策略集') sets++; }
      if (hit(r)) hits++;
    });
    return { visible, hits, sets };
  }
  function wireTreeFilter(bar, rows, opts) {
    if (!bar || bar.dataset.wired) return;
    bar.dataset.wired = '1';
    const q = bar.querySelector('[data-tf-q]');
    const lv = bar.querySelector('[data-tf-level]');
    const sc = bar.querySelector('[data-tf-scope]');
    const cnt = bar.querySelector('[data-tf-count]');
    const reset = bar.querySelector('[data-tf-reset]');
    const run = () => {
      const text = q.value.trim().toLowerCase();
      const active = !!(text || lv.value || sc.value);
      const r = filterTreeRows(rows, text, lv.value, sc.value);
      if (opts.expand && active) rows.forEach(x => {
        if (x.el.hidden) return;
        const cw = x.el.querySelector(':scope > [data-children]');
        if (cw) { cw.hidden = false; x.el.querySelector(':scope > .tree-item .tree-caret')?.classList.remove('closed'); }
      });
      reset.hidden = !active;
      cnt.innerHTML = opts.mode === 'tree'
        ? (r.sets ? `共 ${r.sets} 个策略集${text ? ` · 匹配 ${r.hits} 项` : ''}` : '没有符合筛选条件的策略集')
        : `匹配 ${r.visible} / ${rows.length} 个对象`;
      cnt.classList.toggle('empty', !r.visible);
      if (opts.onChange) opts.onChange(r);
    };
    [q, lv, sc].forEach(x => x.addEventListener('input', run));
    q.addEventListener('search', run);
    reset.addEventListener('click', () => { q.value = ''; lv.value = ''; sc.value = ''; run(); });
    run();
  }

  function wireTree(scope, opts) {
    if (!scope || scope.dataset.wired) return;
    scope.dataset.wired = '1';
    const src = opts && opts.noSource ? '' : ((opts && opts.source) || '最近由配置文件 irisk-policy-overseas-social-20261208.zip 导入。本地修改会在下次导入时被覆盖。');
    const nodes = {};
    const walk = list => list.forEach(n => { nodes[n.id] = n; if (n.children) walk(n.children); });
    walk(M().tree);
    const rows = [];
    const buildRows = (list, parent) => list.forEach(n => {
      const row = { el: scope.querySelector(`.tree-node[data-id="${n.id}"]`), node: n, parent, set: n.type === '策略集' ? n : (parent ? parent.set : null) };
      rows.push(row);
      if (n.children) buildRows(n.children, row);
    });
    buildRows(M().tree, null);
    if (scope.querySelector('[data-tree-filter]')) wireTreeFilter(scope.querySelector('[data-tree-filter]'), rows, { mode: 'tree', expand: true });
    const detail = scope.querySelector('[data-detail]');
    const renderDetail = n => {
      const kids = (n.children || []).filter(c => !c.virtual);
      const counts = n.type === '策略集'
        ? [['策略数量', kids.filter(c => c.type === '策略').length + ' 个'], ['检测器数量', ((n.children || []).find(c => c.virtual)?.children || []).length + ' 个']]
        : n.type === '策略' ? [['规则集数量', kids.filter(c => c.type === '规则集').length + ' 个']]
        : n.type === '规则集' ? [['规则数量', kids.filter(c => c.type === '规则').length + ' 条']]
        : [];
      const fieldPairs = (n.fields || []).map(f => `<div><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>`).join('');
      detail.innerHTML = `<div class="detail-h"><div><div class="detail-kicker">${esc(n.type)} · ${esc(n.code || '分组')}</div>
        <div class="detail-title">${esc(n.name)} ${n.status ? tag(n.status) : ''}</div></div>
        <button class="btn small" data-copy="${esc(n.code || '')}">${icon('copy', 13)} 复制 code</button></div>
        <div class="kv" style="margin:16px 0">
          <div><span>对象类型</span><b>${esc(n.type)}</b></div>
          <div><span>code（编号）</span><b>${esc(n.code || '—')}</b></div>
          <div><span>状态</span><b>${esc(n.status || '—')}</b></div>
          ${n.level ? `<div><span>适用层级</span><b>${esc(n.level)}</b></div><div><span>适用范围</span><b>${esc(n.scope)}</b></div>` : ''}
          ${counts.map(c => `<div><span>${esc(c[0])}</span><b>${esc(c[1])}</b></div>`).join('')}
        </div>
        ${fieldPairs ? `<div class="dw-sec"><div class="dw-h">基础信息</div><div class="kv kv-2">${fieldPairs}</div></div>` : ''}
        ${n.detail ? `<div class="dw-sec"><div class="dw-h">配置说明</div><p class="dw-p">${esc(n.detail)}</p></div>` : ''}
        ${kids.length ? `<div class="dw-sec"><div class="dw-h">旗下挂载</div><div class="child-list">
          ${kids.map(k => `<button class="child-item" data-node="${k.id}"><span class="tree-type">${esc(k.type)}</span><b>${esc(k.name)}</b><span class="mono">${esc(k.code || '')}</span>${k.status ? tag(k.status) : ''}</button>`).join('')}
        </div></div>` : ''}
        ${src ? `<div class="dw-sec"><div class="dw-h">来源</div><p class="dw-p">${esc(src)}</p></div>` : ''}`;
      detail.querySelector('[data-copy]')?.addEventListener('click', e => { UI.copy(e.currentTarget.dataset.copy); });
      detail.querySelectorAll('[data-node]').forEach(b => b.addEventListener('click', () => select(b.dataset.node)));
    };
    function select(id) {
      const n = nodes[id]; if (!n) return;
      scope.querySelectorAll('.tree-item').forEach(x => x.classList.toggle('on', x.dataset.node === id));
      const el = scope.querySelector(`.tree-item[data-node="${id}"]`);
      if (el) {
        let p = el.closest('.tree-node');
        while (p) {
          const wrap = p.parentElement.closest('.tree-node');
          if (wrap) {
            const c = wrap.querySelector(':scope > [data-children]');
            if (c) { c.hidden = false; wrap.querySelector(':scope > .tree-item .tree-caret')?.classList.remove('closed'); }
          }
          p = wrap;
        }
        el.scrollIntoView({ block: 'nearest' });
      }
      renderDetail(n);
    }
    scope.querySelectorAll('.tree-item').forEach(b => b.addEventListener('click', e => {
      const id = b.dataset.node;
      const ch = scope.querySelector(`[data-children="${id}"]`);
      if (ch && e.target.closest('.tree-caret')) { ch.hidden = !ch.hidden; b.querySelector('.tree-caret')?.classList.toggle('closed', ch.hidden); return; }
      select(id);
    }));
    select('ss1');
  }
  /* 深链：config.html#strategy / project.html#tag 直接打开对应页签 */
  function applyHashTab(root) {
    const k = (location.hash || '').replace('#', '');
    if (!k) return;
    const t = root.querySelector(`[data-tabs] .tab[data-t="${k}"]`);
    if (t) setTimeout(() => t.click(), 0);
  }
  function mountConfig(root) {
    wireTree(root.querySelector('[data-panel="strategy"]'));
    bindTabs(root);
    bindMetaDetail(root);
    applyHashTab(root);
  }

  /* ============================================================
     4. 上传配置 → 差异预览 → 确认导入
     ============================================================ */
  function upload() {
    const U = M().upload;
    const cnt = t => U.diffs.filter(d => d.type === t);
    const addN = cnt('add').length, modN = cnt('mod').length, sameN = cnt('same').length, blkN = cnt('blocked').length;
    const total = addN + modN;
    const order = ['策略集', '检测器', '策略', '规则集', '规则', '条件', '标签'];
    const breakdown = t => order.map(l => ({ l, n: cnt(t).filter(d => d.level.startsWith(l)).length })).filter(x => x.n).map(x => `${x.l} ${x.n}`).join(' · ');
    const u = M().upload;
    const steps = ['上传文件', '前置校验', '差异分析', '确认导入'];
    const checks = u.checks.map(c => `<div class="check-row ${c.state}">
      <span class="check-ico">${icon(c.state === 'pass' ? 'check' : 'warning', 15)}</span>
      <div><b>${esc(c.name)}</b><span>${esc(c.desc)}</span></div>${c.state === 'warn' ? `<span class="tag orange">需关注</span>` : `<span class="tag green">通过</span>`}
    </div>`).join('');
    return head('上传配置文件', '',
        `<a class="btn" href="config.html">${icon('arrow-left', 15)} 返回配置管理</a>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-body">
            <div class="stepper" data-stepper>
              ${steps.map((s, i) => `<div class="step ${i === 0 ? 'on' : ''}" data-step="${i}"><span class="step-n">${i + 1}</span><span>${s}</span></div>`).join('<span class="step-line"></span>')}
            </div>
          </div>
        </div>

        <div class="card" data-span="12" data-stage="upload">
          <div class="card-head"><div><div class="card-title">① 上传配置文件</div><div class="card-sub">支持 .zip 配置包（配置包格式 v2），单个文件不超过 50 MB</div></div></div>
          <div class="card-body">
            <div class="dropzone" data-drop>
              ${icon('download', 26)}
              <b>拖拽配置包到此处，或点击选择文件</b>
              <span>文件将仅在本地解析，不会上传至外部服务</span>
              <div class="drop-acts">
                <label class="btn primary">${icon('plus', 15)} 选择文件<input type="file" accept=".zip" data-file hidden></label>
                <button class="btn" data-demo>使用示例文件</button>
              </div>
            </div>
            <div class="file-picked" data-picked hidden>
              <div class="file-ico">${icon('code', 18)}</div>
              <div class="file-b"><b data-fname></b><span data-fmeta></span></div>
              <span class="chip blue" data-fsha></span>
              <button class="icon-btn" data-remove title="移除">${icon('x', 15)}</button>
            </div>
            <div class="upload-foot">
              <button class="btn primary" data-parse disabled>${icon('play', 15)} 开始解析并比对</button>
            </div>
          </div>
        </div>

        <div class="card" data-span="12" data-stage="check" hidden>
          <div class="card-head"><div class="card-title">② 前置校验</div></div>
          <div class="card-body"><div class="check-list">${checks}</div>
            <div class="alert warning" style="margin-top:12px">${icon('warning', 15)}<div><b>名单数据不在同步范围，不阻断导入</b><p>名单库在本地不存在时将自动创建名单库（仅创建库，不同步名单数据），名单数据需在导入后于本地补录。</p></div></div>
          </div>
        </div>

        <div class="card" data-span="12" data-stage="diff" hidden>
          <div class="card-head"><div><div class="card-title">③ 与当前系统配置比对</div><div class="card-sub">对比完成于 2026-12-08 10:26，共识别 ${total} 项变更（新增 ${addN} · 更新 ${modN}）、${u.risks.length} 项风险提示、${blkN} 项不可更新</div></div>
            <div class="card-tools">${seg([{ k: 'all', t: `全部 ${addN + modN + blkN}` }, { k: 'add', t: `新增 ${addN}` }, { k: 'mod', t: `修改 ${modN}` }, { k: 'blocked', t: `不可更新 ${blkN}` }], 'all', 'diff')}</div></div>
          <div class="card-body">
            <div class="stat-grid">
              <div class="stat add"><b>${addN}</b><span>新增对象</span><small>${breakdown('add')}</small></div>
              <div class="stat mod"><b>${modN}</b><span>变更对象</span><small>${breakdown('mod')}</small></div>
              <div class="stat same"><b>${sameN}</b><span>保持不变</span><small>code 与内容均一致，不做任何写入，不列入变更明细</small></div>
              <div class="stat blocked"><b>${blkN}</b><span>不可更新</span><small>引用参数或接口在本地不存在，本次不写入，保持系统现状</small></div>
            </div>
            <div class="alert neutral count-note">${icon('info', 15)}<div><b>变更统计口径</b><p>${esc(u.countNote || '')}</p></div></div>
            <div class="risk-block scope-block">
              <div class="risk-h">${icon('shield', 15)} 同 code 对象的更新范围 <span class="muted">code 为判定依据，不允许变更；允许更新的属性按配置文件覆盖，其余属性保留本地值</span></div>
              <div class="table-wrap"><table class="table scope-table">
                <thead><tr><th style="width:110px">对象类型</th><th>允许更新</th><th style="width:210px">不更新（保留本地值）</th><th style="width:330px">引用校验</th></tr></thead>
                <tbody>${u.updateScope.map(x => `<tr><td><b>${esc(x.type)}</b></td><td class="scope-allow">${esc(x.allow)}</td>
                  <td class="scope-deny">${esc(x.deny)}</td><td class="scope-ref">${esc(x.ref)}</td></tr>`).join('')}</tbody>
              </table></div>
            </div>
            <div class="risk-block">
              <div class="risk-h">${icon('warning', 15)} 风险提示 <span class="muted">共 ${u.risks.length} 项</span></div>
              ${u.risks.map(r => `<div class="risk-item">
                <span class="risk-id">${r.id}</span>
                <div><b>${esc(r.title)}</b>
                <p>${esc(r.desc)}</p></div></div>`).join('')}
            </div>
            <div class="diff-h">变更明细 <span class="muted">按 策略集 → 检测器 / 策略 → 规则集 → 规则 分层，点击行可展开查看条件等子级明细</span></div>
            <div class="diff-filter">
              <select data-df-level aria-label="类型"><option value="">类型：全部</option>${[...new Set(u.diffs.map(d => d.level))].map(x => `<option>${esc(x)}</option>`).join('')}</select>
              <label class="tf-search">${icon('search', 14)}<input type="search" data-df-code placeholder="按 code 筛选"></label>
              <select data-df-set aria-label="策略集"><option value="">策略集：全部</option>${[...new Set(u.diffs.map(d => d.set))].map(x => `<option>${esc(x)}</option>`).join('')}</select>
              <a class="link" data-df-reset hidden>重置</a>
              <span class="muted" data-df-count></span>
            </div>
            <div data-diff-table></div>
          </div>
        </div>
      </div>
      <div class="confirm-bar" data-stage="diff" hidden>
        <div><b>确认导入 ${total} 项变更？</b><span>确认后按策略集逐一更新：单个策略集内任一环节失败，将回退该策略集并继续处理下一个；${blkN} 个不可更新对象本次不写入，保持系统现状。导入在后台异步执行，关闭本页不影响进度。导入过程将影响线上过检数据，请确认当前处于业务低峰期。</span></div>
        <div class="confirm-acts">
          <button class="btn" data-act="cancel">取消</button>
          <button class="btn primary" data-act="confirm">${icon('check', 15)} 确认导入</button>
        </div>
      </div>`;
  }
  function mountUpload(root) {
    const u = M().upload;
    const blkN = u.diffs.filter(d => d.type === 'blocked').length;
    const total = u.diffs.filter(d => d.type === 'add' || d.type === 'mod').length;
    const setStep = n => root.querySelectorAll('.step').forEach((s, i) => s.classList.toggle('on', i <= n));
    const picked = root.querySelector('[data-picked]'), parseBtn = root.querySelector('[data-parse]'), drop = root.querySelector('[data-drop]');
    const fill = f => {
      picked.hidden = false; drop.classList.add('has-file');
      root.querySelector('[data-fname]').textContent = f.name;
      root.querySelector('[data-fmeta]').textContent = `${f.size} · 上传于 ${f.time}`;
      root.querySelector('[data-fsha]').textContent = 'SHA256 ' + f.sha;
      parseBtn.disabled = false;
    };
    root.querySelector('[data-file]').addEventListener('change', e => {
      const file = e.target.files[0];
      if (file) fill({ name: file.name, size: (file.size / 1048576).toFixed(1) + ' MB', time: '刚刚', sha: 'a3f9…c21e' });
    });
    root.querySelector('[data-demo]').addEventListener('click', () => fill(u.file));
    root.querySelector('[data-remove]').addEventListener('click', () => { picked.hidden = true; drop.classList.remove('has-file'); parseBtn.disabled = true; });
    ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) fill({ name: f.name, size: (f.size / 1048576).toFixed(1) + ' MB', time: '刚刚', sha: 'a3f9…c21e' }); });
    drop.addEventListener('click', e => { if (!e.target.closest('button,label')) root.querySelector('[data-file]').click(); });

    parseBtn.addEventListener('click', () => loading(parseBtn, () => {
      root.querySelector('[data-stage="upload"]').hidden = true;
      const chk = root.querySelector('[data-stage="check"]'); chk.hidden = false; setStep(1);
      chk.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        chk.hidden = true;
        root.querySelectorAll('[data-stage="diff"]').forEach(c => c.hidden = false);
        document.body.classList.add('has-confirm');
        setStep(2);
        root.querySelector('[data-stage="diff"]').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 1100);
    }, 900));

    const tbl = root.querySelector('[data-diff-table]');
    const dfLv = root.querySelector('[data-df-level]');
    const dfCode = root.querySelector('[data-df-code]');
    const dfSet = root.querySelector('[data-df-set]');
    const dfReset = root.querySelector('[data-df-reset]');
    const dfCount = root.querySelector('[data-df-count]');
    let segType = 'all';
    const renderDiff = () => {
      const f = segType, lv = dfLv.value, code = dfCode.value.trim().toLowerCase(), set = dfSet.value;
      const changedAll = u.diffs.filter(d => d.type !== 'same');
      const picked = changedAll.filter(d => (f === 'all' || d.type === f) && (!lv || d.level === lv)
        && (!code || d.code.toLowerCase().includes(code)) && (!set || d.set === set));
      const rows = picked.map((d, idx) => {
        const hasSub = (d.sub && d.sub.length) ? d.sub.length : 0;
        const subRows = hasSub ? `<div class="diff-sub"><table class="table sub-table">
          <thead><tr><th style="width:90px">明细类型</th><th>明细项</th><th style="width:230px">当前值</th><th style="width:240px">目标值（配置文件）</th></tr></thead>
          <tbody>${d.sub.map(x => `<tr><td><span class="dt ${x.t === '条件' ? 'dt-cond' : x.t === '引用' ? 'dt-ref' : x.t === '不更新' ? 'dt-skip' : 'dt-field'}">${esc(x.t)}</span></td>
            <td>${esc(x.k)}</td><td class="${x.t === '不更新' ? 'mono' : 'mono diff-old'}">${esc(x.before)}</td>
            <td class="${x.t === '不更新' ? 'mono muted' : x.miss ? 'mono diff-miss' : 'mono diff-new'}">${esc(x.after)}</td></tr>`).join('')}</tbody>
        </table></div>` : '';
        return `<tr class="diff-main${hasSub ? ' has-sub' : ''}" data-main="${idx}">
        <td><span class="lvl lvl-${esc(d.level.split(' ')[0])}">${esc(d.level)}</span></td>
        <td class="mono">${esc(d.code)}</td>
        <td><b>${esc(d.name)}</b><div class="cell-sub">${esc(d.set)}</div></td>
        <td>${diffTag(d.type)}</td><td>${esc(d.field)}</td><td>${esc(d.impact)}</td>
        <td>${(d.risks || []).map(r => `<span class="risk-chip">${r}</span>`).join(' ')}</td>
        <td>${hasSub ? `<button class="link diff-exp" data-exp="${idx}">${icon('chevron-right', 13)} 明细 ${hasSub}</button>` : '<span class="muted">—</span>'}</td></tr>
        <tr class="diff-sub-row" data-sub="${idx}" hidden><td colspan="8">${subRows}</td></tr>`;
      }).join('');
      tbl.innerHTML = table([
        { text: '类型', w: '110px' }, { text: 'code', w: '130px' }, { text: '名称 / 所属' }, { text: '变更', w: '70px' },
        { text: '变更字段', w: '220px' }, { text: '影响说明' }, { text: '风险', w: '90px' }, { text: '明细', w: '80px' }
      ], rows, { foot: `<div class="table-foot"><span class="muted">显示 ${picked.length} / ${changedAll.length} 条变更</span></div>` });
      const active = !!(lv || code || set);
      dfReset.hidden = !active;
      dfCount.textContent = `显示 ${picked.length} / ${changedAll.length} 条变更`;
      dfCount.classList.toggle('empty', !picked.length);
    };
    [dfLv, dfSet].forEach(x => x.addEventListener('change', renderDiff));
    [dfCode].forEach(x => { x.addEventListener('input', renderDiff); x.addEventListener('search', renderDiff); });
    dfReset.addEventListener('click', () => { dfLv.value = ''; dfCode.value = ''; dfSet.value = ''; renderDiff(); });
    renderDiff();
    tbl.addEventListener('click', e => {
      const exp = e.target.closest('[data-exp]');
      if (exp) {
        e.stopPropagation();
        const i = +exp.dataset.exp;
        const sub = tbl.querySelector(`[data-sub="${i}"]`);
        if (sub) { sub.hidden = !sub.hidden; exp.querySelector('.ico')?.classList.toggle('rot'); }
      }
    });
    bindSeg(root, 'diff', v => { segType = v; renderDiff(); });
    root.querySelector('[data-act="cancel"]').addEventListener('click', () => UI.confirm({
      title: '放弃本次导入？', okText: '放弃', danger: true, width: 420,
      body: '尚未写入任何配置，放弃后需要重新上传配置文件。',
      onOk: () => location.href = 'config.html'
    }));
    root.querySelector('[data-act="confirm"]').addEventListener('click', () => {
      UI.modal({
        title: '导入前严重告警与确认', width: 'lg', okText: `确认导入 ${total} 项变更`,
        body: `<div class="alert peak-warn">${icon('warning', 18)}<div><b>严重告警：导入过程将影响线上过检数据的使用</b>
          <p>导入更新期间，涉及变更的策略集对应的线上过检数据将短暂受影响（使用旧配置或延迟生效）。请确认当前处于业务低峰期；如当前非低峰期，请取消并选择低峰期再执行。</p></div></div>
          <label class="chk confirm-chk"><input type="checkbox" data-peak> 我已确认当前处于业务低峰期，并知晓导入将短暂影响线上过检数据</label>
          <div class="alert danger" style="margin-top:12px">${icon('warning', 15)}<div><b>本次导入存在 ${u.risks.length} 项风险，请逐项确认</b>
          <p>已上线规则的变更将在导入成功后立即生效；共用检测器的变更会同时影响引用它的全部策略；本地人工修改将被覆盖。</p></div></div>
          <div class="confirm-list">${u.risks.map(r => `<div class="confirm-item"><span class="risk-id">${r.id}</span><div><b>${esc(r.title)}</b><span>${esc(r.desc)}</span></div></div>`).join('')}</div>
          <label class="chk confirm-chk"><input type="checkbox" data-agree> 我已知晓上述变更会立即生效，并确认覆盖本地人工修改</label>
          ${blkN ? `<label class="chk confirm-chk"><input type="checkbox" data-blocked> 我已知晓 ${blkN} 个对象因引用参数在系统中不存在，本次不会更新</label>` : ''}`,
        onMount: ov => {
          ov.querySelector('.modal').classList.add('confirm-import');
          const ok = ov.querySelector('[data-ok]'); ok.disabled = true;
          const peak = ov.querySelector('[data-peak]'), agree = ov.querySelector('[data-agree]');
          const blk = ov.querySelector('[data-blocked]');
          const gate = () => { ok.disabled = !(peak.checked && agree.checked && (!blk || blk.checked)); };
          peak.addEventListener('change', gate); agree.addEventListener('change', gate);
          if (blk) blk.addEventListener('change', gate);
        },
        onOk: (ov, ok) => loading(ok, () => location.href = 'importing.html', 900)
      });
    });
  }

  /* ============================================================
     4.5 导入执行（异步进度 · 按策略集逐一更新）
     ============================================================ */
  function importing() {
    const im = M().importing;
    const taskRow = (x, state) => {
      const st = state === 'done'
        ? (x.status === 'success' ? '<span class="tag green">处理成功</span>' : '<span class="tag orange">失败 · 已回滚</span>')
        : (state === 'run' ? '<span class="tag blue">处理中…</span>' : '<span class="tag gray">排队中</span>');
      return `<div class="imp-task ${x.status}" data-task="${x.id}" data-status="${state}">
        <div class="imp-task-h">
          <span class="imp-n">${esc(x.name)}</span><span class="mono">${esc(x.set)}</span>
          <span class="imp-state">${st}</span>
        </div>
        <div class="imp-progress"><span data-bar></span></div>
        <div class="imp-task-m">
          <span data-msg>${state === 'done' ? (x.status === 'success' ? `新增 ${x.add} · 修改 ${x.mod} · 耗时 ${x.dur}` : '处理失败，已回滚本策略集') : (state === 'run' ? '正在写入策略集下对象…' : '等待执行')}</span>
          <span class="mono" data-err hidden></span>
        </div>
      </div>`;
    };
    const okN = im.tasks.filter(x => x.status === 'success').length;
    const failN = im.total.fail;
    return head('导入执行', `任务 ${im.taskId} · 配置文件 ${im.file}`,
        `<a class="btn" href="config.html">${icon('arrow-left', 15)} 返回配置管理</a>`)
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head"><div><div class="card-title">导入进度</div><div class="card-sub">导入在后台异步执行，关闭本页不影响导入进度，可稍后到「导入记录」查看结果</div></div>
            <div class="card-tools"><span class="chip blue">异步任务</span><span data-imp-summary></span></div></div>
          <div class="card-body">
            <div class="imp-overview">
              <div class="imp-total"><b data-total-done>0</b><span>/ ${im.total.sets} 个策略集已完成</span></div>
              <div class="imp-bar"><span data-imp-bar></span></div>
              <div class="imp-tags"><span>新增 <b>${im.total.add}</b></span><span>修改 <b>${im.total.mod}</b></span><span>不可更新 <b>${im.total.blocked}</b></span><span>策略集 <b>${im.total.sets}</b></span></div>
            </div>
            <div class="imp-list" data-tasks>
              ${im.tasks.map(x => taskRow(x, 'queued')).join('')}
            </div>
            <div class="imp-done" data-stage-done hidden>
              <b>全部策略集处理完成：${okN} 个成功 · ${failN} 个失败（已回滚）</b>
              <span>失败点与原因可在导入结果页查看，执行日志可下载用于定位。</span>
              <div class="imp-done-acts">
                <button class="btn primary" data-act="result">${icon('check', 15)} 查看导入结果</button>
                <a class="btn" href="config.html">返回配置管理</a>
              </div>
            </div>
            <div class="alert info" style="margin-top:14px">${icon('info', 15)}<div><b>后台继续执行</b><p>本页面关闭后任务不受影响；任务完成后可在「导入记录」中查看结果、下载执行日志。单个策略集失败不会影响其他策略集：失败前先记录该策略集数据库状态，任一步骤失败即回退该策略集，并继续处理下一个策略集。</p></div></div>
          </div>
        </div>
      </div>`;
  }
  function mountImporting(root) {
    const im = M().importing;
    const list = root.querySelector('[data-tasks]');
    const totalBar = root.querySelector('[data-imp-bar]');
    const totalDone = root.querySelector('[data-total-done]');
    const summary = root.querySelector('[data-imp-summary]');
    const setTask = (id, state) => {
      const el = list.querySelector(`[data-task="${id}"]`);
      if (!el) return;
      el.dataset.status = state;
      el.classList.toggle('running', state === 'run');
      const st = el.querySelector('.imp-state');
      const bar = el.querySelector('[data-bar]');
      const msg = el.querySelector('[data-msg]');
      const err = el.querySelector('[data-err]');
      const task = im.tasks.find(x => x.id === id);
      if (state === 'run') {
        st.innerHTML = '<span class="tag blue">处理中…</span>';
        bar.style.width = '55%';
        msg.textContent = '正在写入策略集下对象…';
      } else if (state === 'done') {
        bar.style.width = '100%';
        if (task.status === 'success') {
          st.innerHTML = '<span class="tag green">处理成功</span>';
          msg.textContent = `新增 ${task.add} · 修改 ${task.mod} · 耗时 ${task.dur}`;
        } else {
          st.innerHTML = '<span class="tag orange">失败 · 已回滚</span>';
          msg.textContent = '处理失败，已回滚本策略集';
          if (err) { err.hidden = false; err.textContent = `${task.error.stage}：${task.error.reason}`; }
        }
        const done = [...list.querySelectorAll('[data-task]')].filter(x => x.dataset.status === 'done').length;
        totalDone.textContent = done;
        totalBar.style.width = (done / im.total.sets * 100) + '%';
        if (done === im.total.sets) {
          const okN = im.tasks.filter(x => x.status === 'success').length;
          summary.innerHTML = `<span class="chip green">成功 ${okN}</span><span class="chip orange">失败 ${im.total.fail}</span>`;
          root.querySelector('[data-stage-done]').hidden = false;
          root.querySelector('[data-stage-done]').scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };
    const steps = [];
    im.tasks.forEach(t => { steps.push(['run', t.id]); steps.push(['done', t.id]); });
    let i = 0;
    const tick = () => {
      if (i >= steps.length) return;
      const [state, id] = steps[i++];
      setTask(id, state);
      setTimeout(tick, state === 'run' ? 700 : 520);
    };
    root.querySelector('[data-act="result"]').addEventListener('click', () => location.href = 'result.html?result=partial');
    setTimeout(tick, 600);
  }

  /* ============================================================
     4.6 配置文件中心
     ============================================================ */
  /* ============================================================
     4.5 配置文件中心
     ============================================================ */
  function files() {
    const rows = M().files.rows.map(f => `<tr>
      <td class="mono">${esc(f.id)}</td>
      <td><b>${esc(f.name)}</b><div class="cell-sub">${esc(f.count)}</div></td>
      <td>${esc(f.project)}</td><td class="num">${esc(f.size)}</td>
      <td>${esc(f.time)}</td>
      <td><a class="link" href="#">下载</a></td></tr>`).join('');
    return head('配置文件中心', '')
      + `<div class="content">
        <div class="card" data-span="12">
          <div class="card-head"><div class="card-title">配置文件</div>
            <div class="card-tools">${seg([{ k: 'all', t: '全部' }, { k: '已生成', t: '已生成' }, { k: '生成中', t: '生成中' }], 'all', 'file')}</div></div>
          <div class="card-body"><div class="muted" style="padding:0 16px 12px;font-size:var(--fs-12)">配置文件异步生成，生成完成后可在下方列表中下载</div></div>
          <div class="card-body flush">${table([
            { text: '记录号', w: '165px' }, { text: '配置文件' }, { text: '来源项目', w: '120px' },
            { text: '大小', w: '80px' }, { text: '生成时间', w: '150px' }, { text: '操作', w: '90px' }
          ], rows, { foot: foot(M().files.rows.length) })}</div>
        </div>
      </div>`;
  }
  function mountFiles(root) {
    bindSeg(root, 'file', f => root.querySelectorAll('tbody tr').forEach(tr => {
      tr.style.display = f === 'all' || f === '已生成' ? '' : 'none';
    }));
  }

  /* ============================================================
     5. 执行结果（成功 / 失败）
     ============================================================ */
  function result() {
    const q = new URLSearchParams(location.search).get('result') || 'partial';
    const mode = ['success', 'partial', 'fail'].includes(q) ? q : 'partial';
    const r = M().result[mode] || M().result.partial;
    const imp = M().importing.tasks;
    const tasks = mode === 'success' ? imp.map(t => ({ ...t, status: 'success' }))
      : mode === 'fail' ? r.failed.map((f, i) => ({ id: 'F' + (i + 1), set: f.set, name: f.name, status: 'fail', add: 0, mod: 0, dur: '—', error: f }))
      : imp;
    const committed = r.add + r.mod;
    const changedAll = M().upload.diffs.filter(d => (d.type === 'add' || d.type === 'mod') && !d.set.includes('SS20230208003'));
    const blocked = M().upload.diffs.filter(d => d.type === 'blocked');
    const detailRows = changedAll.map(d => `<tr><td>${diffTag(d.type)}</td><td><span class="lvl lvl-${esc(d.level.split(' ')[0])}">${esc(d.level)}</span></td>
      <td class="mono">${esc(d.code)}</td><td>${esc(d.name)}</td><td>${esc(d.field)}</td></tr>`).join('');
    const meta = '<span>2026-12-08 09:15:09</span><span>耗时 5.4s</span><span>操作人 郑英乐</span>';
    const banner = mode === 'success'
      ? `<div class="banner success"><span class="banner-ico">${icon('check-circle', 22)}</span><div class="banner-b">
          <div class="banner-t">导入成功 <span class="tag green">全部策略集已生效</span></div>
          <div class="banner-d">${r.sets} 个策略集全部处理完成，本次成功写入新增 ${r.add} 项、修改 ${r.mod} 项，变更已立即生效；${r.blocked} 个对象因引用参数在系统中不存在未更新，保持系统现状。</div>
          <div class="banner-m">${meta}</div></div></div>`
      : mode === 'fail'
      ? `<div class="banner danger"><span class="banner-ico">${icon('x-circle', 22)}</span><div class="banner-b">
          <div class="banner-t">导入失败 <span class="tag red">未产生任何变更</span></div>
          <div class="banner-d">${r.sets} 个策略集全部处理失败，每个失败的策略集均已回滚到导入前状态，系统配置与导入前一致。请查看失败点并下载执行日志定位原因。</div>
          <div class="banner-m">${meta}</div></div></div>`
      : `<div class="banner partial"><span class="banner-ico">${icon('warning', 22)}</span><div class="banner-b">
          <div class="banner-t">导入部分成功 <span class="tag orange">${r.ok} 个策略集生效 · ${r.fail} 个失败已回滚</span></div>
          <div class="banner-d">${r.ok} 个策略集处理成功并已生效（新增 ${r.add} 项、修改 ${r.mod} 项，${r.blocked} 个不可更新对象未写入）；${r.fail} 个策略集处理失败并已回滚到导入前状态，未产生任何变更。请查看下方失败点，下载执行日志定位失败原因。</div>
          <div class="banner-m">${meta}</div></div></div>`;
    const taskRows = tasks.map(t => `<div class="set-task ${t.status}">
      <div class="set-task-l"><span class="set-dot ${t.status}"></span><div><b>${esc(t.name)}</b><span class="mono">${esc(t.set)}</span></div></div>
      <div class="set-task-r">${t.status === 'success' ? `<span class="tag green">处理成功</span><span class="muted">新增 ${t.add} · 修改 ${t.mod} · 耗时 ${t.dur}</span>`
        : `<span class="tag orange">失败 · 已回滚</span><span class="muted">本策略集未产生任何变更</span>`}</div>
    </div>`).join('');
    const taskCard = `<div class="card" data-span="12"><div class="card-head"><div><div class="card-title">策略集处理结果</div>
      <div class="card-sub">按策略集逐一更新，单个策略集失败即回滚该策略集，不影响其他策略集</div></div></div>
      <div class="card-body">${taskRows}</div></div>`;
    const errCard = r.failed && r.failed.length ? `<div class="card" data-span="12"><div class="card-head"><div><div class="card-title">失败点（已回滚）</div>
      <div class="card-sub">共 ${r.failed.length} 个策略集失败，每个失败点均给出定位信息，可下载执行日志查看完整过程</div></div></div>
      <div class="card-body">${r.failed.map(f => `<div class="fail-point">
        <div class="fail-point-h"><b>${esc(f.name)}</b><span class="mono">${esc(f.set)}</span><span class="tag orange">已回滚</span></div>
        <div class="err-kv"><div><span>失败阶段</span><b>${esc(f.stage)}</b></div><div><span>对象类型</span><b>${esc(f.objType)}</b></div>
        <div><span>对象 code</span><b class="mono">${esc(f.code)}</b></div><div><span>字段路径</span><b class="mono">${esc(f.field)}</b></div></div>
        <div class="err-reason"><span>失败原因</span><p>${esc(f.reason)}</p></div>
        <button class="btn small" data-copy-err="${esc(f.code)}">${icon('copy', 13)} 复制诊断信息</button>
      </div>`).join('')}</div></div>` : '';
    const blockedCard = (mode !== 'fail' && blocked.length) ? `<div class="card" data-span="12"><div class="card-head"><div><div class="card-title">不可更新对象（未写入）</div>
      <div class="card-sub">以下对象引用的参数或接口在本地不存在，本次保持系统现状；不影响所属策略集内其他对象的更新</div></div></div>
      <div class="card-body flush">${table([
        { text: '变更', w: '80px' }, { text: '类型', w: '130px' }, { text: 'code' }, { text: '名称' }, { text: '不可更新原因' }
      ], blocked.map(d => `<tr><td>${diffTag(d.type)}</td><td><span class="lvl lvl-${esc(d.level.split(' ')[0])}">${esc(d.level)}</span></td>
        <td class="mono">${esc(d.code)}</td><td>${esc(d.name)}</td><td>${esc(d.impact)}</td></tr>`).join(''))}</div></div>` : '';
    const successCards = committed > 0 ? `
        <div class="card" data-span="12"><div class="card-head"><div><div class="card-title">变更摘要</div></div></div>
          <div class="card-body"><div class="stat-grid two">
            <div class="stat add"><b>${r.add}</b><span>新增（成功写入）</span></div>
            <div class="stat mod"><b>${r.mod}</b><span>修改（成功写入）</span></div>
          </div></div></div>
        <div class="card" data-span="12"><div class="card-head"><div><div class="card-title">已写入的变更明细</div></div></div>
          <div class="card-body flush">${table([{ text: '变更', w: '70px' }, { text: '类型', w: '120px' }, { text: 'code' }, { text: '名称' }, { text: '变更字段' }], detailRows)}</div></div>` : '';
    const title = mode === 'success' ? '导入结果 · 成功' : mode === 'fail' ? '导入结果 · 失败' : '导入结果 · 部分失败';
    return head(title, '项目「海外社交娱乐」 · 2026-12-08 09:15',
        `<button class="btn" data-act="log">${icon('download', 15)} 下载执行日志文件</button>`)
      + `<div class="content">${banner}${taskCard}${successCards}${blockedCard}${errCard}</div>`;
  }
  function mountResult(root) {
    root.querySelectorAll('[data-copy-err]').forEach(b => b.addEventListener('click', () => {
      UI.copy(`策略集：${b.closest('.fail-point')?.querySelector('.mono')?.textContent || ''}｜阶段：${b.closest('.fail-point')?.querySelector('.err-kv')?.children[0]?.querySelector('b')?.textContent || ''}｜对象：${b.dataset.copyErr}｜原因：${b.closest('.fail-point')?.querySelector('.err-reason p')?.textContent || ''}`);
    }));
    root.querySelector('[data-act="log"]').addEventListener('click', e => loading(e.currentTarget, () =>
      UI.toast('执行日志 irisk-import-20261208-0915.log 已开始下载', 'success'), 500));
  }

  /* ============================================================
     6. 导入记录
     ============================================================ */
  function imports() {
    const d = M().imports;
    const linkFor = r => r.status === '导入中' ? 'importing.html'
      : r.status === '导入成功' ? 'result.html?result=success'
      : r.status === '部分失败' ? 'result.html?result=partial' : 'result.html?result=fail';
    const rows = d.rows.map((r, i) => `<tr data-imp="${i}" data-status="${esc(r.status)}">
      <td class="nowrap"><b>${esc(r.time)}</b></td>
      <td><b class="mono">${esc(r.file)}</b></td>
      <td>${esc(r.user)}</td>
      <td class="nowrap">${r.status === '导入中' ? '<span class="muted">进行中</span>' : r.dur}</td>
      <td class="nowrap">${r.status === '导入中' ? '<span class="muted">—</span>' : `<span class="green-t">${r.add}</span> <span class="muted">/</span> <span class="orange-t">${r.mod}</span>`}</td>
      <td>${tag(r.status)}${r.failSets > 0 ? `<div class="cell-sub">${r.failSets} 个策略集失败</div>` : ''}</td>
      <td class="mono fail-reason">${r.status === '导入中' ? '后台执行中，关闭页面不影响进度'
        : (r.status === '导入失败' || r.status === '部分失败') ? esc(r.reason) : '—'}</td>
      <td class="ops">${r.status === '导入中'
        ? `<a class="link" href="importing.html">查看进度</a>`
        : `<a class="link" href="${linkFor(r)}">查看结果</a>`}
        <a class="link" data-dl="${i}">下载配置文件</a>
        ${(r.status === '导入成功' || r.status === '部分失败') ? `<a class="link" data-cfg="${i}">查看配置明细</a>` : ''}</td></tr>`).join('');
    return head('导入记录', '', `<button class="btn" data-act="refresh">${icon('refresh', 15)} 刷新</button>`)
      + `<div class="content"><div class="card" data-span="12">
        <div class="card-head"><div><div class="card-title">导入记录</div></div>
          <div class="card-tools">${seg([{ k: 'all', t: '全部' }, { k: '导入中', t: '导入中' }, { k: '导入成功', t: '导入成功' }, { k: '部分失败', t: '部分失败' }, { k: '导入失败', t: '导入失败' }], 'all', 'imp')}</div></div>
        <div class="card-body">${table([
          { text: '导入时间', w: '160px' }, { text: '配置文件', w: '260px' },
          { text: '操作人', w: '90px' }, { text: '耗时', w: '90px' }, { text: '新增 / 修改', w: '110px' },
          { text: '状态', w: '130px' }, { text: '失败原因 / 说明', w: '260px' }, { text: '操作', w: '230px' }
        ], rows, { foot: foot(d.rows.length), minW: '1240px' })}</div>
      </div></div>`;
  }
  function mountImports(root) {
    bindSeg(root, 'imp', f => root.querySelectorAll('tr[data-imp]').forEach(tr => {
      tr.style.display = f === 'all' || tr.dataset.status === f ? '' : 'none';
    }));
    root.querySelector('[data-act="refresh"]').addEventListener('click', e => loading(e.currentTarget, () => UI.toast('导入记录已是最新', 'info'), 700));
    root.querySelectorAll('[data-dl]').forEach(a => a.addEventListener('click', () =>
      UI.toast(`配置文件 ${M().imports.rows[a.dataset.dl].file} 已开始下载`, 'success')));
    root.querySelectorAll('[data-cfg]').forEach(a => a.addEventListener('click', () => openCfgDrawer(M().imports.rows[a.dataset.cfg])));
    if (location.hash === '#cfg') openCfgDrawer(M().imports.rows.find(r => r.status === '导入成功'));
  }

  /* ============================================================
     7. 配置明细（宽抽屉：某次导入成功后配置文件对应的完整配置内容，只读）
     ============================================================ */
  function openCfgDrawer(r) {
    const d = M().project;
    UI.drawer({
      title: '配置明细', kicker: r.file, width: 'min(1080px, 94vw)',
      body: `<div class="kv">
          <div><span>配置文件</span><b class="mono">${esc(r.file)}</b></div>
          <div><span>项目</span><b>${esc(r.project)}</b></div>
          <div><span>导入时间</span><b>${esc(r.time)}</b></div>
          <div><span>操作人</span><b>${esc(r.user)}</b></div>
        </div>
        <div class="tabs" data-tabs>
          <button class="tab on" data-t="meta">元数据</button>
          <button class="tab" data-t="strategy">策略</button>
          <button class="tab" data-t="tag">标签</button>
        </div>
        <div data-panel="meta" class="pt-panel">${metaListHTML(d.metadata)}</div>
        <div data-panel="strategy" class="pt-panel" hidden>
          <div class="split">
            <div class="split-l">
              <div class="split-h">配置目录 ${icon('layers', 13)}</div>
              ${treeFilterHTML()}
              <div class="tree">${M().tree.map(n => treeNode(n, 0)).join('')}</div>
            </div>
            <div class="split-r" data-detail></div>
          </div>
        </div>
        <div data-panel="tag" class="pt-panel" hidden>${tagTable(d.tagRows)}</div>`,
      onMount: (ov) => {
        wireTree(ov.querySelector('[data-panel="strategy"]'), { noSource: true });
        bindTabs(ov);
        bindMetaDetail(ov);
      }
    });
  }

  const PAGES = { projects, project, config, files, upload, importing, result, imports };
  const MOUNTS = { projects: mountProjects, project: mountProject, config: mountConfig, files: mountFiles, upload: mountUpload, importing: mountImporting, result: mountResult, imports: mountImports };
  window.Content = {
    render(page, host) { host.innerHTML = (PAGES[page] || projects)(); this.mount(page, host); },
    mount(page, root) { if (MOUNTS[page]) MOUNTS[page](root); window.dispatchEvent(new Event('resize')); }
  };
})();
