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
      children: [
        { id: 's1', type: '策略', code: 'S20230208095608', name: '本地语言异常', status: '已上线', children: [
          { id: 'rs1', type: '规则集', code: 'RS20230208001', name: '基础规则集', children: [
            { id: 'r1', type: '规则', code: 'R20230208001', name: '注册地与语言不一致', status: '已上线', deps: ['m1'], detail: '条件逻辑：C1 AND C2；动作：拒绝 + 标记「高风险账号」' },
            { id: 'r2', type: '规则', code: 'R20230208002', name: '语言切换频次异常', status: '已上线', deps: ['m1', 'p1'], detail: '条件逻辑：C1 AND (C2 OR C3)；动作：二次验证' }
          ]}
        ]},
        { id: 's2', type: '策略', code: 'S20230208095609', name: '代理标识异常', status: '已上线', children: [
          { id: 'rs2', type: '规则集', code: 'RS20230208002', name: '代理识别规则集', children: [
            { id: 'r3', type: '规则', code: 'R20230208003', name: 'HTTP 头代理特征', status: '已上线', deps: ['lm1'], detail: '条件逻辑：C1 OR C2；动作：人脸核验' }
          ]}
        ]},
        { id: 's3', type: '策略', code: 'S20230208100114', name: 'API 篡改', status: '已上线', children: [
          { id: 'rs3', type: '规则集', code: 'RS20230208003', name: '接口签名规则集', children: [
            { id: 'r4', type: '规则', code: 'R20230208004', name: '签名校验失败', status: '已上线', deps: ['p1'], detail: '条件逻辑：C1 AND C2；动作：拒绝 + 记录' }
          ]}
        ]},
        { id: 'det', type: '检测器分组', name: '检测器（4）', virtual: true, children: [
          { id: 'm1', type: '指标', code: 'M20230208001', name: '账号注册时长', detail: '统计口径：注册时间距当前请求的小时数；窗口 24h', status: '启用' },
          { id: 'm2', type: '指标', code: 'M20230208002', name: '登录 IP 变更次数', detail: '统计口径：同一账号 24h 内登录 IP 去重数；窗口 24h', status: '启用' },
          { id: 'p1', type: '预处理', code: 'P20230208001', name: '设备指纹归一化', detail: '将 12 类设备指纹字段归一化为 3 个标准字段', status: '启用' },
          { id: 'lm1', type: '名单匹配器', code: 'LM20230208001', name: '高风险设备名单', detail: '匹配本地名单「高风险设备库」，未命中时放行', status: '启用' }
        ]},
      ]},
    { id: 'ss2', type: '策略集', code: 'SS20230208002', name: '【通用】App 基础策略集', status: '启用', level: '业务层', scope: 'App 端', children: [
      { id: 's4', type: '策略', code: 'S20230209001201', name: '设备多账号', status: '已上线', children: [
        { id: 'rs4', type: '规则集', code: 'RS20230209001', name: '设备账号规则集', children: [
          { id: 'r5', type: '规则', code: 'R20230209001', name: '单设备绑定多账号', status: '已上线', deps: ['m3'], detail: '条件逻辑：C1 AND C2；动作：限制登录' }
        ]}
      ]},
      { id: 's5', type: '策略', code: 'S20230209100302', name: '充值盗卡', status: '已上线', children: [] },
      { id: 'det2', type: '检测器分组', name: '检测器（1）', virtual: true, children: [
        { id: 'm3', type: '指标', code: 'M20230209002', name: '设备关联账号数', detail: '统计口径：同一设备 24h 内关联的去重账号数；窗口 24h', status: '启用' }
      ]}
    ]}
  ],

  /* ---------- 上传 / 差异分析 ---------- */
  upload: {
    file: { name: 'irisk-policy-overseas-social-20261208.zip', size: '2.4 MB', time: '2026-12-08 10:24', sha: 'a3f9…c21e' },
    checks: [
      { name: '文件格式与版本', desc: '配置包格式 v2，兼容当前私有化系统 v3.6', state: 'pass' },
      { name: 'code 完整性', desc: '策略集 / 策略 / 规则集 / 规则 / 条件 code 均非空且唯一', state: 'pass' },
      { name: '依赖引用', desc: '规则引用的检测器、标签均在包内或已存在于本地', state: 'warn', warn: '名单「高风险设备库」本地不存在' },
      { name: '归属校验', desc: 'code 相同但归属不同的对象将按「更新」覆盖', state: 'pass' }
    ],
    summary: { add: 8, mod: 4, same: 2, risk: 6, del: 0 },
    diffs: [
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '策略集', code: 'SS20230207204903', name: '【通用】Web 基础策略集', type: 'mod', field: '描述、适用范围', impact: '策略集基础信息变更，不影响已上线规则', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '检测器 · 指标', code: 'M20230208001', name: '账号注册时长', type: 'mod', field: '统计口径：24h → 72h', impact: '被 3 个策略共用，变更后立即生效', risks: ['RT-1'] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '检测器 · 名单匹配器', code: 'LM20230208009', name: '高风险 IP 名单', type: 'add', field: '新增检测器', impact: '引用名单「高风险 IP 库」本地不存在，规则仍会创建', risks: ['RT-3'] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '策略', code: 'S20230208095608', name: '本地语言异常', type: 'same', field: '—', impact: '无变化', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则集', code: 'RS20230208001', name: '基础规则集', type: 'same', field: '—', impact: '无变化', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则', code: 'R20230208001', name: '注册地与语言不一致', type: 'mod', field: '条件逻辑 AND → OR；阈值 5 → 3', impact: '已上线规则，变更立即生效', risks: ['RT-2', 'RT-4'] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '条件', code: 'C20230208001', name: '注册国家 ≠ IP 国家', type: 'add', field: '新增条件', impact: '随规则 R20230208001 一并生效', risks: [] },
      { set: 'SS20230207204903 【通用】Web 基础策略集', level: '规则', code: 'R20230208005', name: '批量注册设备聚集', type: 'add', field: '新增规则（含 3 个条件）', impact: '新规则默认停用，需人工启用', risks: [] },
      { set: 'SS20230208002 【通用】App 基础策略集', level: '策略', code: 'S20230209100302', name: '充值盗卡', type: 'mod', field: '状态：停用 → 启用', impact: '状态翻转，变更后立即生效', risks: ['RT-5'] },
      { set: 'SS20230208002 【通用】App 基础策略集', level: '规则集', code: 'RS20230209002', name: '充值风控规则集', type: 'add', field: '新增规则集（含 2 条规则）', impact: '归属策略 S20230209100302', risks: [] },
      { set: 'SS20230208002 【通用】App 基础策略集', level: '规则', code: 'R20230209101', name: '同卡多账号充值', type: 'add', field: '新增规则', impact: '引用检测器 M20230208001（共用）', risks: [] },
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '策略集', code: 'SS20230208003', name: '营销反作弊策略集', type: 'add', field: '新增策略集（含 2 策略 / 3 规则）', impact: '策略集与下挂对象全部新建', risks: [] },
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '策略', code: 'S20230210000512', name: '内容违规', type: 'add', field: '新增策略', impact: '归属策略集 SS20230208003', risks: ['RT-6'] },
      { set: 'SS20230208003 【新增】营销反作弊策略集', level: '标签', code: 'T20230201006', name: '营销羊毛党', type: 'add', field: '新增标签', impact: '标签不存在，将自动创建', risks: [] }
    ],
    risks: [
      { id: 'RT-1', title: '共用检测器发生变更', desc: '指标 M20230208001「账号注册时长」被 3 个策略共用，统计口径由 24h 调整为 72h，变更将对这 3 个策略同时生效。' },
      { id: 'RT-2', title: '已上线规则变更立即生效', desc: '规则 R20230208001「注册地与语言不一致」处于已上线状态，条件逻辑与阈值变更将在导入成功后立即生效，无需二次发布。' },
      { id: 'RT-3', title: '名单数据不在同步范围', desc: '名单匹配器 LM20230208009 引用的名单「高风险 IP 库」在本地不存在。名单数据不做同步，规则仍会正常创建，命中时按「未命中」处理，请后续在本地补录名单。' },
      { id: 'RT-4', title: '本地人工修改将被覆盖', desc: '规则 R20230208001 在 2026-12-02 被本地修改过（操作人：李楠）。本次导入将以配置文件内容覆盖本地修改。' },
      { id: 'RT-5', title: '策略状态发生翻转', desc: '策略 S20230209100302「充值盗卡」状态由「停用」变为「启用」，导入后立即参与线上检测。' },
      { id: 'RT-6', title: 'code 归属发生变化', desc: '策略 S20230210000512 的 code 已存在于本地，但归属策略集不同。按规则将判定为「更新」并覆盖归属关系。' }
    ]
  },

  /* ---------- 执行结果 ---------- */
  result: {
    success: {},
    fail: {
      error: { stage: '提交变更', objType: '规则', code: 'R20230208001', field: 'conditions[1].threshold', reason: '阈值 3 低于该指标允许的最小值 5，违反元数据约束 META-M20230208001-MIN' }
    }
  },

  /* ---------- 导入记录 ---------- */
  imports: {
    rows: [
      { file: 'irisk-policy-overseas-social-20261208.zip', project: '海外社交娱乐', add: 12, mod: 5, status: '导入成功', user: '郑英乐', time: '2026-12-08 10:32', dur: '4.9s' },
      { file: 'irisk-policy-overseas-social-20261208-rc1.zip', project: '海外社交娱乐', add: 12, mod: 5, status: '导入失败', user: '郑英乐', time: '2026-12-08 09:15', dur: '5.4s', reason: '提交变更阶段约束校验失败：规则 R20230208001 阈值 3 低于指标允许的最小值 5' },
      { file: 'irisk-policy-live-20261203.zip', project: '国内直播平台', add: 3, mod: 2, status: '导入成功', user: '郑英乐', time: '2026-12-03 09:12', dur: '3.2s' },
      { file: 'irisk-policy-ecommerce-20261128.zip', project: '跨境电商交易', add: 8, mod: 0, status: '导入成功', user: '李楠', time: '2026-11-28 17:45', dur: '2.7s' },
      { file: 'irisk-policy-finance-20261120.zip', project: '消费金融风控', add: 0, mod: 0, status: '导入失败', user: '李楠', time: '2026-11-20 11:02', dur: '1.9s', reason: '预处理「账号设备指纹聚合」写入失败：编码与本地已有检测器冲突，已写入的变更全部撤销' }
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
