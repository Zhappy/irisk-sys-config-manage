/* 演示数据层：所有业务数字、文案集中在这里，页面只负责渲染。 */
window.MOCK = {
  date: '2026-12-08',
  user: '郑英乐',

  /* ---------- 项目管理 ---------- */
  projects: {
    rows: [
      { id: 'PRJ-2026-0001', name: '海外社交娱乐', bizTypes: ['Android', 'iOS', 'Web', '小程序', 'HarmonyOS'] },
      { id: 'PRJ-2026-0002', name: '国内直播平台', bizTypes: ['Android', 'iOS', 'Web'] },
      { id: 'PRJ-2026-0003', name: '跨境电商交易', bizTypes: ['Android', 'iOS', 'Web', '小程序'] },
      { id: 'PRJ-2026-0004', name: '消费金融风控', bizTypes: ['Android', 'iOS', 'Web'] },
      { id: 'PRJ-2026-0005', name: '游戏出海', bizTypes: ['Android', 'iOS', 'HarmonyOS'] },
      { id: 'PRJ-2026-0006', name: '内容社区', bizTypes: ['Android', 'iOS', 'Web', '小程序'] }
    ]
  },

  /* ---------- 项目详情（参照图1） ---------- */
  project: {
    info: [
      { k: '项目编号', v: 'PRJ-2026-0001' },
      { k: '项目名称', v: '海外社交娱乐' },
      { k: '业务类型', v: 'Android / iOS / Web / 小程序 / HarmonyOS' },
      { k: '策略配置', v: '2 个策略集 · 5 条策略 · 5 条规则 · 5 个检测器' },
      { k: '标签', v: '5 个（随策略配置带出）' }
    ],
    metadata: [
      { name: 'SKU元信息', table: 'business_group', value: 'intelligentrisk' },
      { name: '业务类型元信息', table: 'business_type', value: 'ANDROID, IOS, WINDOWS, WEB, APPLET, HARMONY', detail: true },
      { name: '配置类型', table: 'config_type', value: '全部' },
      { name: '配置定义', table: 'config_def', value: '全部' },
      { name: '枚举类型', table: 'enum_class', value: '全部' },
      { name: '枚举值', table: 'enum_def', value: '全部' },
      { name: '字段集', table: 'field_set', detail: true },
      { name: '字段', table: 'field_def', detail: true },
      { name: '风险等级集', table: 'risk_level_set', detail: true },
      { name: '风险等级', table: 'risk_level_def', detail: true },
      { name: '风险标签集', table: 'risk_tag_set', detail: true }
    ],
    metaDetail: {
      business_type: { cols: ['枚举值', '显示名称', '状态'], rows: [
        ['ANDROID', 'Android', '启用'], ['IOS', 'iOS', '启用'], ['WINDOWS', 'Windows', '启用'],
        ['WEB', 'Web', '启用'], ['APPLET', '小程序', '启用'], ['HARMONY', 'HarmonyOS', '启用']
      ]},
      field_set: { cols: ['字段集 code', '字段集名称', '字段数'], rows: [
        ['FS_ACCOUNT', '账号基础字段集', '12'], ['FS_DEVICE', '设备环境字段集', '9'], ['FS_TRADE', '交易字段集', '15']
      ]},
      field_def: { cols: ['字段 code', '字段名称', '数据类型', '状态'], rows: [
        ['account_id', '账号 ID', 'string', '启用'], ['register_time', '注册时间', 'datetime', '启用'],
        ['device_id', '设备 ID', 'string', '启用'], ['ip', 'IP 地址', 'string', '启用'], ['pay_amount', '支付金额', 'decimal', '启用']
      ]},
      risk_level_set: { cols: ['等级集 code', '等级集名称', '等级数'], rows: [
        ['RLS_DEFAULT', '默认风险等级集', '4'], ['RLS_ACCOUNT', '账号风险等级集', '4']
      ]},
      risk_level_def: { cols: ['等级 code', '等级名称', '分值区间'], rows: [
        ['RL_HIGH', '高风险', '80 - 100'], ['RL_MID', '中风险', '60 - 79'], ['RL_LOW', '低风险', '40 - 59'], ['RL_PASS', '通过', '0 - 39']
      ]},
      risk_tag_set: { cols: ['标签集 code', '标签集名称', '标签数'], rows: [
        ['RTS_ACCOUNT', '账号标签集', '8'], ['RTS_DEVICE', '设备标签集', '5'], ['RTS_TRADE', '交易标签集', '6']
      ]}
    },
    strategyRows: [
      { set: 'SS20230207204903', name: '本地语言异常', code: 'S20230208095608', scope: '注册 / 登录', rules: 3, status: '已上线' },
      { set: 'SS20230207204903', name: '代理标识异常', code: 'S20230208095609', scope: '登录', rules: 2, status: '已上线' },
      { set: 'SS20230207204903', name: 'API 篡改', code: 'S20230208100114', scope: '全场景', rules: 4, status: '已上线' },
      { set: 'SS20230207204903', name: '触控事件异常', code: 'S2023020810049', scope: '注册 / 互动', rules: 2, status: '已上线' },
      { set: 'SS20230208002', name: '设备多账号', code: 'S20230209001201', scope: '登录 / 充值', rules: 3, status: '已上线' },
      { set: 'SS20230208002', name: '充值盗卡', code: 'S20230209100302', scope: '充值', rules: 5, status: '已上线' },
      { set: 'SS20230208002', name: '提现套现', code: 'S20230209100488', scope: '提现', rules: 4, status: '停用' },
      { set: 'SS20230208003', name: '内容违规', code: 'S20230210000512', scope: '内容', rules: 6, status: '已上线' }
    ],
    tagRows: [
      { l1: '账号标签', l2: '风险账号', name: '高风险账号', code: 'T20230201001', visible: true, level: '业务类型层级', scope: 'Android' },
      { l1: '账号标签', l2: '行为异常', name: '疑似工作室', code: 'T20230201002', visible: true, level: '业务类型层级', scope: 'iOS' },
      { l1: '网络标签', l2: '代理识别', name: '代理网络', code: 'T20230201003', visible: false, level: '业务类型层级', scope: 'Web' },
      { l1: '设备标签', l2: '设备状态', name: '新设备', code: 'T20230201004', visible: true, level: '业务类型层级', scope: 'Android' },
      { l1: '交易标签', l2: '充值风险', name: '异常充值', code: 'T20230201005', visible: false, level: '业务类型层级', scope: '小程序' }
    ]
  },

  /* ---------- 配置内容查看（分层树） ---------- */
  tree: [
    { id: 'ss1', type: '策略集', code: 'SS20230207204903', name: '【通用】Web 基础策略集', status: '启用', level: '平台层', scope: 'Web 端',
      fields: [ ['描述', 'Web 端通用基础策略集，覆盖注册 / 登录 / 互动场景'], ['备注', '平台级策略，全部业务共用'], ['更新时间', '2026-12-08 10:32'] ],
      children: [
        { id: 's1', type: '策略', code: 'S20230208095608', name: '本地语言异常', status: '已上线',
          fields: [ ['所属策略集', 'SS20230207204903'], ['优先级', 'P1'], ['执行方式', '同步执行'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
          children: [
          { id: 'rs1', type: '规则集', code: 'RS20230208001', name: '基础规则集',
            fields: [ ['所属策略', '本地语言异常（S20230208095608）'], ['备注', '基础校验规则统一维护'], ['更新时间', '2026-12-08 10:32'] ],
            children: [
            { id: 'r1', type: '规则', code: 'R20230208001', name: '注册地与语言不一致', status: '已上线', deps: ['m1'],
              fields: [ ['所属规则集', 'RS20230208001'], ['条件数量', '2'], ['动作', '拒绝 + 标记「高风险账号」'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
              detail: '条件逻辑：C1 AND C2；动作：拒绝 + 标记「高风险账号」' },
            { id: 'r2', type: '规则', code: 'R20230208002', name: '语言切换频次异常', status: '已上线', deps: ['m1', 'p1'],
              fields: [ ['所属规则集', 'RS20230208001'], ['条件数量', '3'], ['动作', '二次验证'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
              detail: '条件逻辑：C1 AND (C2 OR C3)；动作：二次验证' }
          ]}
        ]},
        { id: 's2', type: '策略', code: 'S20230208095609', name: '代理标识异常', status: '已上线',
          fields: [ ['所属策略集', 'SS20230207204903'], ['优先级', 'P2'], ['执行方式', '同步执行'], ['备注', '代理识别场景专用'], ['更新时间', '2026-12-01 09:12'] ],
          children: [
          { id: 'rs2', type: '规则集', code: 'RS20230208002', name: '代理识别规则集',
            fields: [ ['所属策略', '代理标识异常（S20230208095609）'], ['备注', '—'], ['更新时间', '2026-12-01 09:12'] ],
            children: [
            { id: 'r3', type: '规则', code: 'R20230208003', name: 'HTTP 头代理特征', status: '已上线', deps: ['lm1'],
              fields: [ ['所属规则集', 'RS20230208002'], ['条件数量', '2'], ['动作', '人脸核验'], ['备注', '—'], ['更新时间', '2026-12-01 09:12'] ],
              detail: '条件逻辑：C1 OR C2；动作：人脸核验' }
          ]}
        ]},
        { id: 's3', type: '策略', code: 'S20230208100114', name: 'API 篡改', status: '已上线',
          fields: [ ['所属策略集', 'SS20230207204903'], ['优先级', 'P1'], ['执行方式', '同步执行'], ['备注', '—'], ['更新时间', '2026-11-28 17:45'] ],
          children: [
          { id: 'rs3', type: '规则集', code: 'RS20230208003', name: '接口签名规则集',
            fields: [ ['所属策略', 'API 篡改（S20230208100114）'], ['备注', '—'], ['更新时间', '2026-11-28 17:45'] ],
            children: [
            { id: 'r4', type: '规则', code: 'R20230208004', name: '签名校验失败', status: '已上线', deps: ['p1'],
              fields: [ ['所属规则集', 'RS20230208003'], ['条件数量', '2'], ['动作', '拒绝 + 记录'], ['备注', '—'], ['更新时间', '2026-11-28 17:45'] ],
              detail: '条件逻辑：C1 AND C2；动作：拒绝 + 记录' }
          ]}
        ]},
        { id: 'det', type: '检测器分组', name: '检测器（4）', virtual: true, children: [
          { id: 'm1', type: '指标', code: 'M20230208001', name: '账号注册时长',
            fields: [ ['类型', '指标'], ['所属策略集', 'SS20230207204903'], ['被引用策略数', '3'], ['更新时间', '2026-12-08 10:32'] ],
            detail: '统计口径：注册时间距当前请求的小时数；窗口 24h', status: '启用' },
          { id: 'm2', type: '指标', code: 'M20230208002', name: '登录 IP 变更次数',
            fields: [ ['类型', '指标'], ['所属策略集', 'SS20230207204903'], ['被引用策略数', '1'], ['更新时间', '2026-11-20 11:02'] ],
            detail: '统计口径：同一账号 24h 内登录 IP 去重数；窗口 24h', status: '启用' },
          { id: 'p1', type: '预处理', code: 'P20230208001', name: '设备指纹归一化',
            fields: [ ['类型', '预处理'], ['所属策略集', 'SS20230207204903'], ['被引用策略数', '2'], ['更新时间', '2026-11-20 11:02'] ],
            detail: '将 12 类设备指纹字段归一化为 3 个标准字段', status: '启用' },
          { id: 'lm1', type: '名单匹配器', code: 'LM20230208001', name: '高风险设备名单',
            fields: [ ['类型', '名单匹配器'], ['所属策略集', 'SS20230207204903'], ['引用名单', '高风险设备库（本地存在）'], ['被引用策略数', '1'], ['更新时间', '2026-12-01 09:12'] ],
            detail: '匹配本地名单「高风险设备库」，未命中时放行', status: '启用' }
        ]},
      ]},
    { id: 'ss2', type: '策略集', code: 'SS20230208002', name: '【通用】App 基础策略集', status: '启用', level: '业务层', scope: 'App 端',
      fields: [ ['描述', 'App 端通用基础策略集，覆盖登录 / 充值 / 提现场景'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
      children: [
      { id: 's4', type: '策略', code: 'S20230209001201', name: '设备多账号', status: '已上线',
        fields: [ ['所属策略集', 'SS20230208002'], ['优先级', 'P1'], ['执行方式', '异步执行'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
        children: [
        { id: 'rs4', type: '规则集', code: 'RS20230209001', name: '设备账号规则集',
          fields: [ ['所属策略', '设备多账号（S20230209001201）'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
          children: [
          { id: 'r5', type: '规则', code: 'R20230209001', name: '单设备绑定多账号', status: '已上线', deps: ['m3'],
            fields: [ ['所属规则集', 'RS20230209001'], ['条件数量', '2'], ['动作', '限制登录'], ['备注', '—'], ['更新时间', '2026-12-08 10:32'] ],
            detail: '条件逻辑：C1 AND C2；动作：限制登录' }
        ]}
      ]},
      { id: 's5', type: '策略', code: 'S20230209100302', name: '充值盗卡', status: '已上线',
        fields: [ ['所属策略集', 'SS20230208002'], ['优先级', 'P1'], ['执行方式', '同步执行'], ['备注', '充值场景核心策略'], ['更新时间', '2026-12-08 10:32'] ],
        children: [] },
      { id: 'det2', type: '检测器分组', name: '检测器（1）', virtual: true, children: [
        { id: 'm3', type: '指标', code: 'M20230209002', name: '设备关联账号数',
          fields: [ ['类型', '指标'], ['所属策略集', 'SS20230208002'], ['被引用策略数', '1'], ['更新时间', '2026-11-20 11:02'] ],
          detail: '统计口径：同一设备 24h 内关联的去重账号数；窗口 24h', status: '启用' }
      ]}
    ]}
  ],

  /* ---------- 上传 / 差异分析 ---------- */
  upload: {
    file: { name: 'irisk-policy-overseas-social-20261208.zip', size: '2.4 MB', time: '2026-12-08 10:24', sha: 'a3f9…c21e' },
    checks: [
      { name: '文件格式与版本', desc: '配置包格式 v2，兼容当前私有化系统 v3.6', state: 'pass' },
      { name: 'code 完整性', desc: '策略集 / 策略 / 规则集 / 规则 / 条件 code 均非空且唯一', state: 'pass' },
      { name: '依赖引用', desc: '规则引用的检测器、标签均在包内或已存在于本地', state: 'pass' },
      { name: '引用存在性', desc: '校验指标、规则、预处理、名单匹配器引用的变量参数、处理接口与名单库', state: 'warn', warn: '3 个对象引用的参数 / 接口在本地不存在，标记为不可更新' },
      { name: '归属校验', desc: 'code 相同但归属不同的对象将按「更新」覆盖', state: 'pass' }
    ],
    summary: { add: 8, mod: 5, same: 2, blocked: 3, risk: 7 },
    countNote: '统计口径：新增 / 修改按独立配置对象计数（策略集、检测器、策略、规则集、规则、标签）。条件、条件逻辑、动作作为所属规则的子明细，并入所属规则，不单独计数。不可更新的对象不计入新增 / 修改，本次不写入、保持系统现状；本次导入不删除任何对象。',
    updateScope: [
      { type: '策略', allow: '名称、描述、状态', deny: '创建人、创建时间（系统记录）', ref: '—' },
      { type: '指标', allow: '名称、统计周期、主视角、从视角、统计函数、计算方式、计算步长、固定窗口、筛选条件、筛选条件逻辑关系、计算主体、存储类型、状态', deny: '创建人、创建时间（系统记录）',
        ref: '主视角 / 从视角 / 筛选条件引用的参数本地不存在时不可更新；按「字段路径」设置时无法判定，默认存在' },
      { type: '规则', allow: '名称、风险等级、风险标签、可见性、状态、条件（左变量、操作符、右变量、证据）、条件逻辑、熔断配置、灰度配置、描述、熔断开关、定时下线设置', deny: '创建人、创建时间（系统记录）',
        ref: '条件引用的变量参数本地不存在时不可更新；按「字段路径」设置时无法判定，默认存在' },
      { type: '预处理', allow: '名称、处理接口、接口入参、备注', deny: '创建人、创建时间（系统记录）',
        ref: '接口入参引用的参数、处理接口本地不存在时不可更新；按「字段路径」设置时无法判定，默认存在' },
      { type: '名单匹配器', allow: '名称、匹配字段、字段格式、匹配名单库名称、备注', deny: '创建人、创建时间（系统记录）',
        ref: '匹配字段引用的参数本地不存在时不可更新；匹配名单库不存在时自动创建名单库，允许更新' }
    ],
    diffs: [
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '策略集', code: 'SS20230207204903', name: '【通用】Web 基础策略集', type: 'mod', field: '描述、适用范围', impact: '策略集基础信息变更，不影响已上线规则', risks: [],
        sub: [
          { t: '字段', k: '描述', before: 'Web 端通用基础策略集', after: 'Web 端与移动端通用基础策略集' },
          { t: '字段', k: '适用范围', before: 'Web 端', after: 'Web 端 / 移动端' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '检测器 · 指标', code: 'M20230208001', name: '账号注册时长', type: 'mod', field: '统计口径：24h → 72h', impact: '被 3 个策略共用，变更后立即生效', risks: ['RT-1'],
        sub: [
          { t: '字段', k: '统计口径（窗口）', before: '24h', after: '72h' },
          { t: '字段', k: '统计方式', before: '注册时间距请求小时数', after: '注册时间距请求小时数（含设备换绑重算）' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '检测器 · 指标', code: 'M20230208002', name: '登录 IP 变更次数', type: 'blocked', field: '主视角、统计周期、统计函数', impact: '主视角引用的参数在本地不存在，本次不更新，保持系统现状', risks: ['RT-7'],
        sub: [
          { t: '引用', k: '主视角引用参数 device.risk_score', before: '本地不存在', after: 'device.risk_score（配置文件）', miss: true },
          { t: '字段', k: '统计周期', before: '24h', after: '1h' },
          { t: '字段', k: '统计函数', before: 'count(distinct)', after: 'count(distinct ip)' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则', code: 'R20230208006', name: '异常地理位置登录', type: 'blocked', field: '条件 C20230208061 左变量、风险等级', impact: '条件引用的变量参数在本地不存在，本次不更新，保持系统现状', risks: ['RT-7'],
        sub: [
          { t: '引用', k: '条件 C20230208061 左变量引用变量 V2026-0917', before: '本地不存在', after: 'V2026-0917（配置文件）', miss: true },
          { t: '字段', k: '风险等级', before: '中风险', after: '高风险' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '检测器 · 名单匹配器', code: 'LM20230208009', name: '高风险 IP 名单', type: 'add', field: '新增检测器', impact: '引用的名单库「高风险 IP 库」本地不存在，导入时自动创建名单库；名单数据不同步，需在本地补录', risks: ['RT-3'],
        sub: [
          { t: '字段', k: '检测器类型', before: '—', after: '名单匹配器' },
          { t: '字段', k: '引用名单', before: '—', after: '高风险 IP 库（本地不存在，仅提示）' },
          { t: '字段', k: '匹配方式', before: '—', after: 'IP 前缀精确匹配' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '策略', code: 'S20230208095608', name: '本地语言异常', type: 'same', field: '—', impact: '无变化', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则集', code: 'RS20230208001', name: '基础规则集', type: 'same', field: '—', impact: '无变化', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则', code: 'R20230208001', name: '注册地与语言不一致', type: 'mod', field: '条件逻辑 AND → OR；阈值 5 → 3', impact: '已上线规则，变更立即生效', risks: ['RT-2', 'RT-4'],
        sub: [
          { t: '条件', k: 'C20230208002 · 注册语言与 IP 语言不一致', before: '阈值 5', after: '阈值 3' },
          { t: '条件', k: 'C20230208001 · 注册国家 ≠ IP 国家', before: '不存在', after: '新增条件：注册国家 ≠ IP 国家' },
          { t: '字段', k: '条件逻辑', before: 'C1 AND C2', after: 'C1 OR C2' }
        ]},
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则', code: 'R20230208005', name: '批量注册设备聚集', type: 'add', field: '新增规则（含 3 个条件）', impact: '新规则默认停用，需人工启用', risks: [],
        sub: [
          { t: '条件', k: 'C20230208051 · 同设备注册数', before: '—', after: '≥ 5（24h 窗口）' },
          { t: '条件', k: 'C20230208052 · 注册 IP 归属地聚集', before: '—', after: '≥ 3 个地域' },
          { t: '条件', k: 'C20230208053 · 设备指纹相似度', before: '—', after: '≥ 0.8' },
          { t: '字段', k: '初始状态', before: '—', after: '停用（需人工启用）' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '策略', code: 'S20230209100302', name: '充值盗卡', type: 'mod', field: '状态：停用 → 启用', impact: '状态翻转，变更后立即生效', risks: ['RT-5'],
        sub: [
          { t: '字段', k: '状态', before: '停用', after: '启用' },
          { t: '字段', k: '备注', before: '—', after: '充值场景核心策略' },
          { t: '不更新', k: '创建人 / 创建时间', before: '郑英乐 / 2026-02-09 10:32', after: '系统记录，保留本地值，不参与比对' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '检测器 · 预处理', code: 'P20230208003', name: '设备指纹解析', type: 'blocked', field: '处理接口、接口入参', impact: '处理接口在本地不存在，本次不更新，保持系统现状', risks: ['RT-7'],
        sub: [
          { t: '引用', k: '处理接口 PRE-2026-092', before: '本地不存在', after: 'PRE-2026-092（配置文件）', miss: true },
          { t: '字段', k: '接口入参', before: 'device_id, os', after: 'device_id, os, app_version' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '检测器 · 名单匹配器', code: 'LM20230208010', name: '高风险设备库匹配', type: 'mod', field: '匹配名单库：设备黑名单库 → 高风险设备库', impact: '匹配名单库「高风险设备库」本地不存在，将自动创建名单库；名单数据不同步，需在本地补录', risks: ['RT-3'],
        sub: [
          { t: '字段', k: '匹配名单库名称', before: '设备黑名单库', after: '高风险设备库（本地不存在，自动创建名单库）' },
          { t: '字段', k: '匹配字段', before: 'device_id', after: 'device_id, ip' },
          { t: '字段', k: '字段格式', before: '原始值', after: 'MD5 后匹配' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '规则集', code: 'RS20230209002', name: '充值风控规则集', type: 'add', field: '新增规则集（含 2 条规则）', impact: '归属策略 S20230209100302', risks: [],
        sub: [
          { t: '字段', k: '所属策略', before: '—', after: '充值盗卡（S20230209100302）' },
          { t: '字段', k: '规则数量', before: '—', after: '2' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '规则', code: 'R20230209101', name: '同卡多账号充值', type: 'add', field: '新增规则', impact: '引用检测器 M20230208001（共用）', risks: [],
        sub: [
          { t: '条件', k: 'C20230209111 · 同卡绑定账号数', before: '—', after: '≥ 3（24h 窗口）' },
          { t: '条件', k: 'C20230209112 · 充值金额', before: '—', after: '≥ 1000（24h 窗口）' },
          { t: '字段', k: '状态', before: '—', after: '停用（需人工启用）' }
        ]},
      { set: 'SS20230208002 【通用】App 基础策略集', level: '规则', code: 'R20230209102', name: '短时间内多卡充值', type: 'add', field: '新增规则', impact: '归属充值风控规则集 RS20230209002', risks: [],
        sub: [
          { t: '条件', k: 'C20230209121 · 充值卡更换频次', before: '—', after: '≥ 2 次 / 10 分钟' },
          { t: '字段', k: '状态', before: '—', after: '停用（需人工启用）' }
        ]},
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '策略集', code: 'SS20230208003', name: '营销反作弊策略集', type: 'add', field: '新增策略集（含 1 策略 / 1 规则）', impact: '策略集与下挂对象全部新建', risks: [],
        sub: [
          { t: '字段', k: '适用层级', before: '—', after: '业务层' },
          { t: '字段', k: '适用范围', before: '—', after: '全端' }
        ]},
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '策略', code: 'S20230210000512', name: '内容违规', type: 'add', field: '新增策略', impact: '归属策略集 SS20230208003', risks: ['RT-6'],
        sub: [
          { t: '字段', k: '所属策略集', before: 'SS20230207204903（本地）', after: 'SS20230208003（配置文件）' },
          { t: '字段', k: '状态', before: '—', after: '已上线' }
        ]},
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '标签', code: 'T20230201006', name: '营销羊毛党', type: 'add', field: '新增标签', impact: '标签不存在，将自动创建', risks: [],
        sub: [
          { t: '字段', k: '一级标签', before: '—', after: '营销标签' },
          { t: '字段', k: '二级标签', before: '—', after: '营销羊毛党' },
          { t: '字段', k: '可见性', before: '—', after: '不可见' }
        ]}
    ],
    risks: [
      { id: 'RT-1', title: '共用检测器发生变更', desc: '指标 M20230208001「账号注册时长」被 3 个策略共用，统计口径由 24h 调整为 72h，变更将对这 3 个策略同时生效。' },
      { id: 'RT-2', title: '已上线规则变更立即生效', desc: '规则 R20230208001「注册地与语言不一致」处于已上线状态，条件逻辑与阈值变更将在导入成功后立即生效，无需二次发布。' },
      { id: 'RT-3', title: '名单数据不在同步范围', desc: '名单匹配器 LM20230208009、LM20230208010 引用的名单库「高风险 IP 库」「高风险设备库」在本地不存在，导入时将自动创建名单库（仅创建库，不同步名单数据）；规则正常创建，命中时按「未命中」处理，请后续在本地补录名单。' },
      { id: 'RT-4', title: '本地人工修改将被覆盖', desc: '规则 R20230208001 在 2026-12-02 被本地修改过（操作人：李楠）。本次导入将以配置文件内容覆盖本地修改。' },
      { id: 'RT-5', title: '策略状态发生翻转', desc: '策略 S20230209100302「充值盗卡」状态由「停用」变为「启用」，导入后立即参与线上检测。' },
      { id: 'RT-6', title: 'code 归属发生变化', desc: '策略 S20230210000512 的 code 已存在于本地，但归属策略集不同。按规则将判定为「更新」并覆盖归属关系。' },
      { id: 'RT-7', title: '引用参数在本地不存在', desc: '3 个对象（指标 M20230208002、规则 R20230208006、预处理 P20230208003）引用的参数或接口在本地不存在，差异对比中标记为「不可更新」：本次不写入、保持系统现状，不影响所属策略集内其他对象的更新。' }
    ]
  },

  /* ---------- 导入执行（异步进度 · 按策略集逐一更新） ---------- */
  importing: {
    file: 'irisk-policy-overseas-social-20261208.zip',
    taskId: 'IMPORT-20261208-1032',
    total: { sets: 3, ok: 2, fail: 1, add: 8, mod: 5, blocked: 3 },
    tasks: [
      { id: 'T1', set: 'SS20230207204903', name: '【通用】Web 基础策略集', status: 'success', add: 2, mod: 3, dur: '1.2s' },
      { id: 'T2', set: 'SS20230208002', name: '【通用】App 基础策略集', status: 'success', add: 3, mod: 2, dur: '0.8s' },
      { id: 'T3', set: 'SS20230208003', name: '【新增】营销反作弊策略集', status: 'fail', add: 0, mod: 0, dur: '—',
        error: { stage: '写入检测器', objType: '检测器', code: 'D20230208009', field: 'detector.config', reason: '检测器 code 与本地现有对象冲突：本地策略集 SS20230207204903 下已存在同名检测器定义，无法写入，已回滚本策略集' } }
    ],
    failSets: [ 'SS20230208003' ]
  },

  /* ---------- 执行结果 ---------- */
  result: {
    success: { mode: 'success', sets: 2, ok: 2, fail: 0, add: 5, mod: 5, blocked: 3, failed: [] },
    partial: {
      mode: 'partial', sets: 3, ok: 2, fail: 1, add: 5, mod: 5, blocked: 3,
      failed: [
        { set: 'SS20230208003', name: '【新增】营销反作弊策略集', stage: '写入检测器', objType: '检测器', code: 'D20230208009', field: 'detector.config',
          reason: '检测器 code 与本地现有对象冲突：本地策略集 SS20230207204903 下已存在同名检测器定义，无法写入。本策略集已回滚，未产生任何变更；其余 2 个策略集已生效。' }
      ]
    },
    fail: {
      mode: 'fail', sets: 2, ok: 0, fail: 2, add: 0, mod: 0, blocked: 3,
      failed: [
        { set: 'SS20230207204903', name: '【通用】Web 基础策略集', stage: '写入规则', objType: '规则', code: 'R20230208001', field: 'conditions[1].threshold',
          reason: '阈值 3 低于该指标允许的最小值 5，违反元数据约束 META-M20230208001-MIN。本策略集已回滚，未产生任何变更。' },
        { set: 'SS20230208002', name: '【通用】App 基础策略集', stage: '提交变更', objType: '策略', code: 'S20230209100302', field: 'status',
          reason: '状态提交失败：该策略当前处于停用保护状态，需先解除保护。本策略集已回滚，未产生任何变更。' }
      ]
    }
  },

  /* ---------- 导入记录 ---------- */
  imports: {
    rows: [
      { file: 'irisk-policy-overseas-social-20261208.zip', project: '海外社交娱乐', add: 8, mod: 4, status: '导入成功', user: '郑英乐', time: '2026-12-08 10:32', dur: '4.9s', failSets: 0 },
      { file: 'irisk-policy-overseas-social-20261208-rc1.zip', project: '海外社交娱乐', add: 6, mod: 3, status: '部分失败', user: '郑英乐', time: '2026-12-08 09:15', dur: '5.4s', failSets: 1, reason: '策略集 SS20230208003 处理失败并已回滚，其余 2 个策略集已生效' },
      { file: 'irisk-policy-live-20261203.zip', project: '国内直播平台', add: 3, mod: 2, status: '导入成功', user: '郑英乐', time: '2026-12-03 09:12', dur: '3.2s', failSets: 0 },
      { file: 'irisk-policy-ecommerce-20261128.zip', project: '跨境电商交易', add: 8, mod: 0, status: '导入成功', user: '李楠', time: '2026-11-28 17:45', dur: '2.7s', failSets: 0 },
      { file: 'irisk-policy-finance-20261120.zip', project: '消费金融风控', add: 0, mod: 0, status: '导入失败', user: '李楠', time: '2026-11-20 11:02', dur: '1.9s', failSets: 2, reason: '2 个策略集均处理失败并已回滚，系统配置与导入前一致' },
      { file: 'irisk-policy-overseas-social-20261208-v3.zip', project: '海外社交娱乐', add: 8, mod: 4, status: '导入中', user: '郑英乐', time: '2026-12-08 11:05', dur: '进行中', failSets: 0, running: true }
    ]
  },

  /* ---------- 配置文件中心 ---------- */
  files: {
    rows: [
      { id: 'FILE-20261208-004', name: 'irisk-policy-overseas-social-20261208.zip', count: '2 策略集 · 5 策略 · 5 规则', project: '海外社交娱乐', size: '1.8 MB', status: '已生成', time: '2026-12-08 10:30' },
      { id: 'FILE-20261208-003', name: 'irisk-policy-overseas-social-20261208-rc1.zip', count: '2 策略集 · 5 策略 · 5 规则', project: '海外社交娱乐', size: '1.8 MB', status: '生成中', time: '2026-12-08 09:10' },
      { id: 'FILE-20261203-001', name: 'irisk-policy-live-20261203.zip', count: '2 策略集 · 5 策略 · 16 规则', project: '国内直播平台', size: '1.2 MB', status: '已生成', time: '2026-12-03 09:08' },
      { id: 'FILE-20261128-002', name: 'irisk-policy-ecommerce-20261128.zip', count: '2 策略集 · 6 策略 · 18 规则', project: '跨境电商交易', size: '1.4 MB', status: '已生成', time: '2026-11-28 17:40' }
    ]
  },

};
