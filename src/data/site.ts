export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  highlights?: string[];
  year: string;
  cover: 'song' | 'blog' | 'quote' | 'more';
  image?: string;
  imageAlt?: string;
  links: { repo?: string; demo?: string };
  featured?: boolean;
};

export type ContactItem = {
  label: string;
  value: string;
  href?: string;
  copy?: string;
  external?: boolean;
};

const email = 'cpt110412@163.com';
const github = 'https://github.com/chenpintao';
const blog = 'https://tblog.cpt110412.dpdns.org';

export const site = {
  name: 'Jasper Tate',
  handle: '苹果吃陶陶',
  initials: 'JT',
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai',
  title: 'Jasper Tate · 苹果吃陶陶',
  description: 'Jasper Tate（苹果吃陶陶）的个人主页。',
  url: 'https://jasper.pages.dev',
  version: '0.1.0',
  email,
  motion: { cinematic: true, duration: 18, intensity: 0.65 },
  contacts: [
    { label: 'Email', value: email, href: `mailto:${email}`, copy: email },
    { label: 'GitHub', value: 'GitHub', href: github, external: true },
    { label: 'Blog', value: 'Blog', href: blog, external: true },
  ] as ContactItem[],
  status: '',
  role: '',
  headline: ['JASPER', 'TATE'],
  chineseName: '苹果吃陶陶',
  tagline: '',
  intro: [] as string[],
  motto: '',
  quote: {
    text: '傻瓜从不自嘲。聪明人嘲笑自己的失误。天才不仅嘲笑自己的失误，而且嘲笑自己的成功。',
    author: '周国平',
  },
  now: [] as string[],
  interests: [] as string[],
  stats: [] as { value: string; label: string }[],
  projects: [
    {
      slug: 'tsongs',
      title: 'TSongsSXZ',
      subtitle: '校园点歌平台',
      description: '',
      stack: ['Node.js', 'Express', 'SQLite', 'JavaScript'],
      highlights: [],
      year: '',
      cover: 'song',
      links: { repo: 'https://github.com/chenpintao/TSongsSXZ' },
      featured: true,
    },
    {
      slug: 'rin1',
      title: 'Rin1',
      subtitle: '',
      description: '',
      stack: ['TypeScript', 'Cloudflare'],
      year: '',
      cover: 'blog',
      links: { repo: 'https://github.com/chenpintao/Rin1' },
    },
    {
      slug: 'wind-daily-quote',
      title: 'Wind Daily Quote',
      subtitle: 'Windows 桌面浮窗',
      description: '',
      stack: ['Python', 'PyQt5'],
      year: '',
      cover: 'quote',
      links: { repo: 'https://github.com/chenpintao/wind-daily-quote' },
    },
  ] as Project[],
  moreRepos: [] as { name: string; lang: string }[],
  labels: {
    heroWork: '查看项目', heroContact: '联系', localTime: 'LOCAL', build: 'BUILD',
    aboutIndex: '01 / ABOUT', aboutEyebrow: 'ABOUT / 关于', aboutTitle: '关于',
    profile: 'PROFILE', now: 'NOW', interests: 'INTERESTS', quote: 'QUOTE', stats: 'NUMBERS',
    workIndex: '02 / WORK', workEyebrow: 'SELECTED WORK / 项目', workTitle: '项目',
    featured: 'FEATURED', projectPreview: 'PROJECT PREVIEW', viewSource: 'VIEW SOURCE', viewDemo: 'LIVE DEMO', allRepos: '全部仓库',
    stackIndex: '03 / TOOLKIT', stackEyebrow: 'TOOLKIT / 栈', stackTitle: '技术栈',
    contactEyebrow: 'CONTACT / 联系', contactTitle: '联系', copy: 'COPY', copyEmail: '复制邮箱地址',
  },
  stack: [
    { name: '语言', code: 'LANG', items: ['C++', 'TypeScript', 'JavaScript', 'Python', 'Ruby'] },
    { name: 'Web', code: 'WEB', items: ['Astro', 'HTML / CSS', 'Canvas', 'Node.js', 'Express'] },
    { name: '工具', code: 'SYS', items: ['SQLite', 'Git', 'Linux', 'Cloudflare'] },
  ],
  links: {
    github,
    blog,
  },
  nav: [
    { label: '关于', href: '#about', index: '01' },
    { label: '项目', href: '#work', index: '02' },
    { label: '联系', href: '#contact', index: '03' },
  ],
};

export const marqueeWords = [
  'C++',
  'ASTRO',
  'CLOUDFLARE',
  'LINUX',
];
