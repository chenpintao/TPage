export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  highlights?: string[];
  year: string;
  cover: 'song' | 'blog' | 'quote' | 'more';
  links: { repo?: string; demo?: string };
  featured?: boolean;
};

export const site = {
  name: 'Jasper Tate',
  handle: '苹果吃陶陶',
  initials: 'JT',
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai',
  title: 'Jasper Tate · 苹果吃陶陶',
  description:
    'Jasper Tate（苹果吃陶陶）的个人主页。高中生，写 C++、做 Web、折腾博客。少量项目，一点想法。',
  url: 'https://jasper.pages.dev',
  version: '0.1.0',
  email: 'cpt110412@163.com',
  status: '在线 · 正在摸鱼',
  role: '高中生 / 写代码的人',
  headline: ['JASPER', 'TATE'],
  chineseName: '苹果吃陶陶',
  tagline: '把想法写成代码，把代码过成生活。',
  intro: [
    '姓陈，网名苹果吃陶陶，INTJ。白天和公式较劲，晚上和 bug 较劲。',
    '喜欢算法、Web，以及一切可以折腾的东西。',
  ],
  motto: 'Stay curious. Ship things.',
  quote: {
    text: '傻瓜从不自嘲。聪明人嘲笑自己的失误。天才不仅嘲笑自己的失误，而且嘲笑自己的成功。',
    author: '周国平',
  },
  now: ['准备 CSPS，补算法与数学', '打磨 TSongsSXZ 的排播与下载', '继续折腾这个主页'],
  interests: ['C++', '算法竞赛', '数学', 'Web', 'Cloudflare', '周深', '摸鱼'],
  stats: [
    { value: '03', label: '精选项目' },
    { value: '07', label: '公开仓库' },
    { value: '∞', label: '待办事项' },
  ],
  projects: [
    {
      slug: 'tsongs',
      title: 'TSongsSXZ',
      subtitle: '校园点歌平台',
      description:
        '从点歌、审核、排播到下载归档的一站式系统。三步完成点歌；排播按分层规则抽选，并保留候选快照与种子，方便复算。',
      stack: ['Node.js', 'Express', 'SQLite', 'JavaScript'],
      highlights: ['三步点歌', '分层排播', '断点续传', '审计哈希链'],
      year: '2026',
      cover: 'song',
      links: { repo: 'https://github.com/chenpintao/TSongsSXZ' },
      featured: true,
    },
    {
      slug: 'rin1',
      title: 'Rin1',
      subtitle: '博客系统实践',
      description: '围绕 Rin 的二次开发与部署折腾，记录一个博客从能跑到顺手的过程。',
      stack: ['TypeScript', 'Cloudflare'],
      year: '2026',
      cover: 'blog',
      links: { repo: 'https://github.com/chenpintao/Rin1' },
    },
    {
      slug: 'wind-daily-quote',
      title: 'Wind Daily Quote',
      subtitle: 'Windows 桌面浮窗',
      description: '轻量的 Windows 桌面每日一言浮窗，支持 TXT / MD / DOCX / DOC，基于 PyQt5。',
      stack: ['Python', 'PyQt5'],
      year: '2025',
      cover: 'quote',
      links: { repo: 'https://github.com/chenpintao/wind-daily-quote' },
    },
  ] as Project[],
  moreRepos: [
    { name: 'TNote', lang: 'Python' },
    { name: 'MydirAdmin', lang: 'Python' },
    { name: 'Tzy-Box', lang: 'JavaScript' },
    { name: 'school-engine', lang: 'Ruby' },
  ],
  stack: [
    { name: '语言', code: 'LANG', items: ['C++', 'TypeScript', 'JavaScript', 'Python', 'Ruby'] },
    { name: 'Web', code: 'WEB', items: ['Astro', 'HTML / CSS', 'Canvas', 'Node.js', 'Express'] },
    { name: '工具', code: 'SYS', items: ['SQLite', 'Git', 'Linux', 'Cloudflare'] },
  ],
  links: {
    github: 'https://github.com/chenpintao',
    blog: 'https://tblog.cpt110412.dpdns.org',
    rss: 'https://tblog.cpt110412.dpdns.org/rss.xml',
  },
  nav: [
    { label: '关于', href: '#about', index: '01' },
    { label: '项目', href: '#work', index: '02' },
    { label: '栈', href: '#stack', index: '03' },
    { label: '联系', href: '#contact', index: '04' },
  ],
};

export const marqueeWords = [
  'C++',
  'ASTRO',
  'CLOUDFLARE',
  'LINUX',
  'INTJ',
  'BUILD IN PUBLIC',
  '摸鱼',
  '算法竞赛',
  '周深',
];
