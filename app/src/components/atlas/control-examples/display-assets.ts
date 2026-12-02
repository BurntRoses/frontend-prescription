// Local editorial sample content. Covers and portraits are deterministic SVG assets.
const svgUri = (body: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(body)}`;

export const displayStories = [
  {
    title: '海岸观测计划', category: '自然记录', period: '2026 · 秋季',
    summary: '沿着潮汐线，记录海岸的缓慢变化。',
    detail: '本期整理了舟山 8 处观测点的潮位记录、岸线照片与声音采样。下一次现场记录安排在 11 月 16 日清晨。',
    metrics: ['8 处观测点', '24 份记录', '6 位协作者'],
    color: '#286d7a',
    cover: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#c5d5d0"/><stop offset="1" stop-color="#e6e4cd"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#4b8890"/><stop offset="1" stop-color="#133f4c"/></linearGradient></defs><rect width="900" height="440" fill="url(#sky)"/><circle cx="675" cy="112" r="46" fill="#fff7d6"/><path d="M0 195 Q170 180 345 205 T900 194 V440 H0Z" fill="url(#water)"/><path d="M0 320 Q200 214 430 329 T900 270 V440 H0Z" fill="#3f7b80"/><path d="M0 365 Q250 262 465 370 T900 324" fill="none" stroke="#a5c7bf" stroke-width="4"/><path d="M0 402 Q255 299 485 408 T900 358" fill="none" stroke="#d9e4d4" stroke-width="3"/><path d="M0 440 V374 Q100 345 195 405 T370 440Z" fill="#c7b69b"/><g stroke="#c8d5cc" fill="none" opacity=".5"><path d="M410 237h90m30 0h95m-350 17h85m293 4h115m-130 25h82"/></g></svg>'),
  },
  {
    title: '山野路线手册', category: '户外路线', period: '第 07 期',
    summary: '从山脚到云层，找到适合周末的路线。',
    detail: '莫干山环线全长 12.8 公里，累计爬升 620 米。路线经过竹林、水库和山脊，途中设有 3 处补给点。',
    metrics: ['12.8 公里', '620 米爬升', '约 5 小时'],
    color: '#53674c',
    cover: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440"><rect width="900" height="440" fill="#e9e6da"/><circle cx="678" cy="100" r="48" fill="#dcb879"/><path d="M-80 420 270 74 580 440Z" fill="#b2b69b"/><path d="M220 440 580 100 970 440Z" fill="#7b8a6c"/><path d="M-60 440 95 240 270 440Z" fill="#62755c"/><path d="M420 440 710 207 980 440Z" fill="#405e4a"/><path d="M450 440q-65-80 5-120t25-78q-45-29 25-73" fill="none" stroke="#e7d7b3" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 10"/><circle cx="505" cy="169" r="9" fill="#e7d7b3"/><g fill="none" stroke="#e4e5d9" opacity=".35"><path d="m580 143 130 140m-130-96 92 100m-90-50 73 80"/></g></svg>'),
  },
  {
    title: '城市声音档案', category: '声音采集', period: '杭州 · 2026',
    summary: '收录街道、车站和日常生活中的声音。',
    detail: '这份声音地图收录 36 段现场录音：清晨的菜市场、桥下的水声、末班地铁，以及雨后的老街。每段录音均附采集时间与地点。',
    metrics: ['36 段录音', '9 个街区', '128 分钟'],
    color: '#ae573d',
    cover: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440"><rect width="900" height="440" fill="#ead5c0"/><circle cx="455" cy="221" r="157" fill="#b55e45"/><circle cx="455" cy="221" r="105" fill="none" stroke="#f6e5cf" stroke-width="2"/><circle cx="455" cy="221" r="51" fill="#ead5c0"/><g fill="#684d40"><rect x="85" y="190" width="12" height="62" rx="6"/><rect x="113" y="145" width="12" height="152" rx="6"/><rect x="141" y="105" width="12" height="232" rx="6"/><rect x="169" y="160" width="12" height="122" rx="6"/><rect x="197" y="126" width="12" height="190" rx="6"/><rect x="225" y="182" width="12" height="78" rx="6"/><rect x="675" y="190" width="12" height="62" rx="6"/><rect x="703" y="145" width="12" height="152" rx="6"/><rect x="731" y="105" width="12" height="232" rx="6"/><rect x="759" y="160" width="12" height="122" rx="6"/><rect x="787" y="126" width="12" height="190" rx="6"/><rect x="815" y="182" width="12" height="78" rx="6"/></g><path d="M455 194v54m-27-27h54" stroke="#684d40" stroke-width="4"/></svg>'),
  },
];

const portrait = (background: string, shirt: string, hair: string, skin: string, style: number) => svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${background}"/><path d="M15 120q2-37 45-37t45 37" fill="${shirt}"/><path d="M49 77h22v22H49z" fill="${skin}"/><ellipse cx="60" cy="52" rx="26" ry="31" fill="${skin}"/><path d="${style === 0 ? 'M33 55V38q0-28 29-27 32 0 26 38l-9-16q-18 12-38 9l-7 20Z' : style === 1 ? 'M30 77V41q0-30 30-30t31 30v43H77V43q-10-2-17-15-8 15-22 18v34Z' : 'M32 53q-11-24 8-33 4-16 23-12 20-7 27 12 13 17-4 40l-4-22q-21 5-41-4l-6 24Z'}" fill="${hair}"/><g fill="${hair}"><circle cx="50" cy="54" r="2"/><circle cx="70" cy="54" r="2"/></g><path d="M53 69q7 5 14 0" fill="none" stroke="#a96853" stroke-width="2" stroke-linecap="round"/></svg>`);

export const displayPeople = [
  {name: '林禾', role: '视觉设计', initials: '林', image: portrait('#d7e4dc', '#587367', '#353a32', '#e8b996', 0), note: '负责版式、配色与插画，已完成 12 份设计稿。'},
  {name: '沈予', role: '内容编辑', initials: '沈', image: portrait('#e9d9cf', '#a96950', '#49362e', '#efc5a6', 1), note: '负责现场记录与专题编辑，已整理 24 份内容。'},
  {name: '周远', role: '前端开发', initials: '周', image: portrait('#d9dfe8', '#526b89', '#34323c', '#d6a581', 2), note: '负责交互和上线发布，本周完成 8 项更新。'},
  {name: '陈简', role: '项目管理', initials: '陈', image: portrait('#e8e3c8', '#8b8051', '#343e39', '#e9bc9e', 0), note: '负责进度安排与素材归档，下次评审为周五。'},
];

export const displayTimeline = [
  {date: '11 月 03 日 · 09:20', title: '完成现场采集', detail: '8 处观测点的照片与潮位记录已归档。'},
  {date: '11 月 04 日 · 14:30', title: '完成内容校对', detail: '校对了 24 份记录，补齐位置和采集时间。'},
  {date: '11 月 05 日 · 10:00', title: '发布秋季专题', detail: '专题已开放浏览，协作者可继续补充记录。'},
];
