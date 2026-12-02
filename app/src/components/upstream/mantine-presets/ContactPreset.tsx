import { useState, type FormEvent } from 'react';
import { Accordion, ActionIcon, Badge, Box, Button, Container, Group, Paper, SimpleGrid, Stack, Tabs, Text, Textarea, TextInput, Title } from '@mantine/core';
import { IconAt, IconCheck, IconClipboardText, IconEdit, IconMapPin, IconPhone, IconRestore, IconSend, IconSun, IconX } from '@tabler/icons-react';
import { FrameModal, MantineScope, useActionFeedback, useStoredModel } from './Scope';
import shell from './Shell.module.css';
import contact from './Contact.module.css';
import icons from './ContactIcons.module.css';
import faq from './Faq.module.css';
import contactCss from './Contact.module.css?inline';
import iconsCss from './ContactIcons.module.css?inline';
import faqCss from './Faq.module.css?inline';
import background from './ContactBackground.svg?raw';

type Draft = { name: string; email: string; subject: string; message: string };
type Inquiry = Draft & { id: string; createdAt: string; status: '待沟通' | '已撤回' };
const emptyDraft: Draft = { name: '', email: '', subject: '', message: '' };
const contactDetails = [
  { title: '邮箱', value: 'hello@north.example.com', icon: IconAt },
  { title: '电话', value: '021 5555 0100', icon: IconPhone },
  { title: '地址', value: '上海 · 静安区', icon: IconMapPin },
  { title: '工作时间', value: '周一至周五 10:00—18:00', icon: IconSun },
];
const questions = [
  { id: 'services', title: '可以委托哪些项目？', answer: '品牌定位、视觉识别、产品网站和数字产品设计均可委托。你可以提供现有材料，也可以从业务目标开始讨论。' },
  { id: 'brief', title: '需要准备哪些资料？', answer: '请提供项目目标、目标用户、现有品牌资料、期望上线时间和预算范围。已有网站或产品原型也可以一并整理。' },
  { id: 'schedule', title: '项目周期如何安排？', answer: '品牌网站通常分为需求梳理、视觉方向、界面设计和开发交付四个阶段。范围确认后，我们会提供逐阶段的排期和验收节点。' },
  { id: 'delivery', title: '交付包含哪些内容？', answer: '根据委托范围交付设计源文件、组件规范、动效说明和前端源码。字体、图片和第三方素材的授权范围会列入交付清单。' },
  { id: 'changes', title: '需求变更如何处理？', answer: '阶段内的调整记录在同一份项目清单中。新增页面、功能或交付内容会单独确认费用和排期。' },
];

function ContactContent() {
  const [savedDraft, storeDraft, draftError] = useStoredModel<Draft>('prescription-mantine-contact-draft', emptyDraft);
  const [inquiries, storeInquiries, inquiryError] = useStoredModel<Inquiry[]>('prescription-mantine-contact-inquiries', []);
  const [draft, setDraft] = useState(savedDraft);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const [tab, setTab] = useState<string | null>('new');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSaved, completeDraft] = useActionFeedback();
  const [submitted, completeSubmit] = useActionFeedback();
  const selected = inquiries.find(item => item.id === selectedId);
  const field = (key: keyof Draft, value: string) => setDraft(current => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof Draft, string>> = {};
    if (!draft.name.trim()) nextErrors.name = '请输入姓名';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) nextErrors.email = '请输入有效邮箱';
    if (!draft.subject.trim()) nextErrors.subject = '请输入项目主题';
    if (!draft.message.trim()) nextErrors.message = '请输入项目需求';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const value = Object.fromEntries(Object.entries(draft).map(([key, text]) => [key, text.trim()])) as Draft;
    const next = editingId
      ? inquiries.map(item => item.id === editingId ? { ...item, ...value, status: '待沟通' as const } : item)
      : [{ ...value, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: '待沟通' as const }, ...inquiries];
    if (storeInquiries(next)) {
      setEditingId(null);
      completeSubmit();
      storeDraft(emptyDraft);
      setDraft(emptyDraft);
    }
  };
  const edit = (item: Inquiry) => {
    setDraft({ name: item.name, email: item.email, subject: item.subject, message: item.message });
    setEditingId(item.id);
    setErrors({});
    setSelectedId(null);
    setTab('new');
  };
  const changeStatus = (item: Inquiry) => storeInquiries(inquiries.map(current => current.id === item.id ? { ...current, status: item.status === '待沟通' ? '已撤回' : '待沟通' } : current));

  return <>
    <style>{contactCss + '\n' + iconsCss + '\n' + faqCss}</style>
    <main className={shell.contactPage}>
      <header className={shell.contactHeader}><h1>联系北岸</h1></header>
      <Tabs value={tab} onChange={setTab} className={shell.contactTabs}>
        <Tabs.List mb="xl"><Tabs.Tab value="new" leftSection={<IconEdit size={17} />}>项目咨询</Tabs.Tab><Tabs.Tab value="history" leftSection={<IconClipboardText size={17} />}>提交记录{inquiries.length ? ` · ${inquiries.length}` : ''}</Tabs.Tab></Tabs.List>
        <Tabs.Panel value="new">
          <Paper shadow="md" radius="lg">
            <div className={contact.wrapper}>
              <aside className={contact.contacts} style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(background)}")` }}>
                <Text component="h2" fz="lg" fw={700} className={contact.title} c="#fff">北岸设计</Text>
                <Stack gap="xl">{contactDetails.map(({ icon: Icon, title, value }) => <div className={icons.wrapper} key={title}><Box mr="md"><Icon size={24} stroke={1.6} /></Box><div><Text size="sm" className={icons.title}>{title}</Text><Text className={icons.description}>{value}</Text></div></div>)}</Stack>
              </aside>
              <form className={contact.form} onSubmit={submit} noValidate>
                <Text component="h2" fz="lg" fw={700} className={contact.title}>{editingId ? '修改需求' : '项目需求'}</Text>
                <div className={contact.fields}>
                  <SimpleGrid cols={{ base: 1, sm: 2 }}><TextInput label="姓名" autoComplete="name" value={draft.name} onChange={event => field('name', event.currentTarget.value)} error={errors.name} /><TextInput label="邮箱" type="email" autoComplete="email" value={draft.email} onChange={event => field('email', event.currentTarget.value)} error={errors.email} /></SimpleGrid>
                  <TextInput mt="lg" label="项目主题" value={draft.subject} onChange={event => field('subject', event.currentTarget.value)} error={errors.subject} />
                  <Textarea mt="lg" label="需求" minRows={5} autosize value={draft.message} onChange={event => field('message', event.currentTarget.value)} error={errors.message} />
                  <Group justify="flex-end" mt="xl"><Button data-action-role="secondary" type="button" variant="default" onClick={() => { if (storeDraft(draft)) completeDraft(); }} leftSection={draftSaved ? <IconCheck size={17} /> : undefined}>{draftSaved ? '已保存' : '保存草稿'}</Button><Button data-action-role="primary" type="submit" className={contact.control} leftSection={submitted ? <IconCheck size={17} /> : <IconSend size={17} />}>{submitted ? '已提交' : editingId ? '保存修改' : '提交需求'}</Button></Group>
                  {(draftError || inquiryError) && <p className={shell.error} role="alert">{draftError || inquiryError}</p>}
                </div>
              </form>
            </div>
          </Paper>
        </Tabs.Panel>
        <Tabs.Panel value="history">
          {!inquiries.length ? <Paper py={64} ta="center"><IconClipboardText size={36} stroke={1.3} /><Text mt="md" mb="xl">暂无提交记录</Text><Button variant="light" onClick={() => setTab('new')}>填写需求</Button></Paper> : <div>{inquiries.map(item => <article key={item.id} className={shell.ticketRow}><div><h3>{item.subject}</h3><p>{item.name} · {new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium' }).format(new Date(item.createdAt))}</p></div><Badge className={shell.ticketStatus} color={item.status === '待沟通' ? 'blue' : 'gray'} variant="light">{item.status}</Badge><Group gap="xs" wrap="nowrap"><Button variant="subtle" onClick={() => setSelectedId(item.id)}>查看</Button><ActionIcon variant="subtle" color="gray" aria-label={item.status === '待沟通' ? '撤回' + item.subject : '恢复' + item.subject} onClick={() => changeStatus(item)}>{item.status === '待沟通' ? <IconX size={18} /> : <IconRestore size={18} />}</ActionIcon></Group></article>)}</div>}
          {inquiryError && <p className={shell.error} role="alert">{inquiryError}</p>}
        </Tabs.Panel>
      </Tabs>
      <Container size="sm" className={faq.wrapper}>
        <Title order={2} ta="center" className={faq.title}>常见问题</Title>
        <Accordion variant="separated">{questions.map(item => <Accordion.Item className={faq.item} value={item.id} key={item.id}><Accordion.Control>{item.title}</Accordion.Control><Accordion.Panel>{item.answer}</Accordion.Panel></Accordion.Item>)}</Accordion>
      </Container>
    </main>
    <FrameModal opened={Boolean(selected)} onClose={() => setSelectedId(null)} title={selected?.subject} size="lg" centered>
      {selected && <Stack gap="xl"><Group justify="space-between"><Text>{selected.name}</Text><Badge variant="light" color={selected.status === '待沟通' ? 'blue' : 'gray'}>{selected.status}</Badge></Group><Text>{selected.email}</Text><Text style={{ whiteSpace: 'pre-wrap' }}>{selected.message}</Text><Group justify="flex-end"><Button variant="default" onClick={() => changeStatus(selected)}>{selected.status === '待沟通' ? '撤回需求' : '恢复需求'}</Button><Button leftSection={<IconEdit size={17} />} onClick={() => edit(selected)}>编辑需求</Button></Group></Stack>}
    </FrameModal>
  </>;
}

export default function ContactPreset() { return <MantineScope><ContactContent /></MantineScope>; }
