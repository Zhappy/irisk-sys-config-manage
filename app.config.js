/* 框架配置层：产品信息 / 用户 / 菜单 / 通知。改这里即可换一套产品，不动框架代码。 */
window.APP = {
  storageKey: 'irisk.sync.proto',
  product: {
    name: '智能风控后台',
    short: 'IRISK',
    tagline: '策略中台 · 私有化配置同步',
    env: '生产环境'
  },
  user: {
    name: '郑英乐',
    role: '策略运维管理员',
    email: 'zhengyingle@corp.example.com',
    org: '智能风控部'
  },
  modules: [
    { icon: 'shield', label: '智能风控后台', sub: '策略与配置管理', href: 'index.html' },
    { icon: 'boxes', label: '策略中台', sub: 'SaaS 策略生产', href: '#' },
    { icon: 'activity', label: '易盾平台', sub: '检测与数据', href: '#' }
  ],
  nav: [
    { title: '私有化管理', open: true, items: [
      { page: 'projects', label: '项目管理', icon: 'layers', href: 'index.html', badge: '6' },
      { page: 'project',  label: '项目详情', icon: 'file',  href: 'views/project.html', sub: true },
      { page: 'files',    label: '配置文件中心', icon: 'folder', href: 'views/files.html' }
    ]},
    { title: '系统管理', open: true, items: [
      { page: 'config', label: '配置管理', icon: 'settings', href: 'views/config.html' }
    ]}
  ],
  /* 不在菜单中的页面（流程页）归属，用于面包屑展示 */
  crumbGroup: { upload: '系统管理', result: '系统管理', imports: '系统管理' },
  notifications: [
    { type: 'warning', unread: true,  title: '配置导入失败', desc: '导入在「提交变更」阶段失败，已写入的变更全部撤销，未产生任何变更', time: '12 分钟前' },
    { type: 'success', unread: true,  title: '配置文件已生成', desc: '项目「海外社交娱乐」配置文件已生成，可前往配置文件中心下载', time: '1 小时前' },
    { type: 'info',    unread: false, title: '配置已导入', desc: '配置已导入，可在导入记录中查看该次配置明细', time: '昨天 18:22' }
  ]
};
