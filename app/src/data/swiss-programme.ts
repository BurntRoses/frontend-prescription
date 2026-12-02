export type ProgrammeDay = 'sat' | 'sun';
export type ProgrammeFilter = 'all' | 'talk' | 'workshop' | 'booked';
export type ProgrammeSession = {
  id: string; day: ProgrammeDay; time: string; end: string;
  title: string; speaker: string; role: string; kind: 'talk' | 'workshop';
  room: string; summary: string; agenda: string[];
};

/** Local event content for the typographic composition; not a published event listing. */
export const programmeDays = [
  {id: 'sat', date: '11.21', weekday: '周六', iso: '20261121'},
  {id: 'sun', date: '11.22', weekday: '周日', iso: '20261122'},
] as const;
export const programmeSessions: ProgrammeSession[] = [
  {id: '01', day: 'sat', time: '10:30', end: '12:00', title: '字体与城市', speaker: '林禾', role: '字体设计师', kind: 'talk', room: '一层报告厅', summary: '从街道招牌、路牌和公共导视出发，讨论中文字形与城市信息的关系。', agenda: ['街道文字的采集与分类', '字面、字距与远距离辨认', '公共导视中的中西文编排']},
  {id: '02', day: 'sat', time: '14:00', end: '15:30', title: '网格中的图像', speaker: '陈序', role: '平面设计师', kind: 'workshop', room: '二层工作室', summary: '使用同一组文字与图像，完成三种跨列构图，比较信息顺序与留白。', agenda: ['确定内容起点与列轨', '建立主图、标题和图注的比例', '从横版重排为竖版']},
  {id: '04', day: 'sat', time: '16:00', end: '17:00', title: '展览中的阅读顺序', speaker: '沈予', role: '展览设计师', kind: 'talk', room: '一层报告厅', summary: '以展览前言、作品标签与空间导览为线索，安排不同阅读距离的信息层级。', agenda: ['入口信息与内容密度', '标签系统与编号对齐', '连续阅读与停留节点']},
  {id: '05', day: 'sun', time: '10:00', end: '11:30', title: '一本书的版心', speaker: '许言', role: '书籍设计师', kind: 'workshop', room: '二层工作室', summary: '用短文、图片与注释建立一套书页网格，检查连续页面的节奏。', agenda: ['页边、行长与装订空间', '正文、注释与图片跨列', '跨页的重复与变化']},
  {id: '06', day: 'sun', time: '13:30', end: '14:30', title: '信息的尺度', speaker: '周远', role: '信息设计师', kind: 'talk', room: '一层报告厅', summary: '比较海报、目录和交互界面的信息密度，讨论字号、间距与操作的对应关系。', agenda: ['从内容结构建立字阶', '用间距表达信息分组', '按可用宽度调整布局']},
  {id: '03', day: 'sun', time: '15:30', end: '17:00', title: '独立出版实践', speaker: '周予', role: '独立出版人', kind: 'workshop', room: '二层工作室', summary: '从选题、编排到装订，制作一本可以带走的折页小册。', agenda: ['材料整理与编辑取舍', '折页、出血与印刷尺寸', '制作与装订']},
];
export type ProgrammeState = {day: ProgrammeDay; filter: ProgrammeFilter; booked: string[]};
export function normaliseProgrammeState(value: unknown): ProgrammeState {
  const source = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  return {
    day: source.day === 'sun' ? 'sun' : 'sat',
    filter: ['all', 'talk', 'workshop', 'booked'].includes(String(source.filter)) ? source.filter as ProgrammeFilter : 'all',
    booked: Array.isArray(source.booked) ? [...new Set(source.booked.filter((id): id is string => typeof id === 'string' && programmeSessions.some(session => session.id === id)))] : [],
  };
}
export function visibleProgramme(state: ProgrammeState) {
  return programmeSessions.filter(session => session.day === state.day && (
    state.filter === 'all' || (state.filter === 'booked' ? state.booked.includes(session.id) : session.kind === state.filter)
  ));
}
const escapeCalendar = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
export function programmeCalendar(booked: string[], now = new Date()) {
  const utc = (day: string, time: string) => new Date(Date.UTC(Number(day.slice(0,4)), Number(day.slice(4,6))-1, Number(day.slice(6,8)), Number(time.slice(0,2))-8, Number(time.slice(3)))).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, 'Z');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Frontend Prescription//Programme//ZH', 'CALSCALE:GREGORIAN'];
  for (const session of programmeSessions.filter(item => booked.includes(item.id))) {
    const day = programmeDays.find(item => item.id === session.day)!;
    lines.push('BEGIN:VEVENT', `UID:swiss-${day.iso}-${session.id}@frontend-prescription.local`, `DTSTAMP:${stamp}`,
      `DTSTART:${utc(day.iso, session.time)}`, `DTEND:${utc(day.iso, session.end)}`,
      `SUMMARY:${escapeCalendar(session.title)}`, `LOCATION:${escapeCalendar('城市设计馆 · '+session.room)}`,
      `DESCRIPTION:${escapeCalendar(session.speaker+'｜'+session.summary)}`, 'END:VEVENT');
  }
  // RFC 5545: fold UTF-8 content lines at 75 octets, including the continuation space.
  const encoder = new TextEncoder();
  return [...lines, 'END:VCALENDAR'].flatMap(line => {
    const folded: string[] = []; let part = '', bytes = 0;
    for (const char of line) { const length = encoder.encode(char).length; if (bytes + length > 75) {folded.push(part); part = ' '; bytes = 1;} part += char; bytes += length; }
    return [...folded, part];
  }).join('\r\n')+'\r\n';
}
