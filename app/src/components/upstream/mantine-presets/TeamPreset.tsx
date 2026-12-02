import {useState,type FormEvent} from 'react';
import {ActionIcon,Avatar,Badge,Button,Card,Group,Paper,SegmentedControl,Select,Stack,Switch,Table,Text,TextInput,Textarea} from '@mantine/core';
import {IconBellRinging,IconCheck,IconMail,IconSearch,IconSettings,IconUserPlus,IconUsers,IconUserCheck,IconUserOff} from '@tabler/icons-react';
import {FrameModal,MantineScope,useStoredModel,useActionFeedback} from './Scope';
import classes from './Shell.module.css';
import nav from './Navbar.module.css';
import switches from './Switches.module.css';
import navCss from './Navbar.module.css?inline';
import switchCss from './Switches.module.css?inline';

type Member={id:string;name:string;email:string;role:string;lastActive:string;active:boolean};
const initialMembers:Member[]=[
  {id:'1',name:'林知远',email:'zhiyuan@north.design',role:'管理员',lastActive:'今天',active:true},
  {id:'2',name:'陈亦青',email:'yiqing@north.design',role:'协作者',lastActive:'昨天',active:true},
  {id:'3',name:'何川',email:'hechuan@north.design',role:'协作者',lastActive:'2 天前',active:true},
  {id:'4',name:'周沐',email:'zhoumu@north.design',role:'访客',lastActive:'5 天前',active:false},
  {id:'5',name:'许悦',email:'xuyue@north.design',role:'访客',lastActive:'3 天前',active:true},
];
type Panel='members'|'notifications'|'profile';
const menu=[{id:'members' as const,label:'成员权限',icon:IconUsers},{id:'notifications' as const,label:'通知设置',icon:IconBellRinging},{id:'profile' as const,label:'个人资料',icon:IconSettings}];

function TeamContent(){
  const [panel,setPanel]=useState<Panel>('members');
  const [members,saveMembers,memberError]=useStoredModel('prescription-mantine-team-members',initialMembers);
  const [notifications,saveNotifications,notificationError]=useStoredModel('prescription-mantine-team-notifications',{messages:true,review:true,comments:false,weekly:true});
  const [profile,saveProfile,profileError]=useStoredModel('prescription-mantine-team-profile',{name:'林知远',email:'zhiyuan@north.design',title:'设计负责人',bio:'负责品牌体验与产品设计。'});
  const [draft,setDraft]=useState(profile),[profileErrors,setProfileErrors]=useState<Record<string,string>>({});
  const [query,setQuery]=useState(''),[invite,setInvite]=useState(false),[form,setForm]=useState({name:'',email:'',role:'协作者'}),[inviteErrors,setInviteErrors]=useState<Record<string,string>>({});
  const [saved,complete]=useActionFeedback();
  const [inviteDone,completeInvite]=useActionFeedback();
  const persistMember=(id:string,change:Partial<Member>)=>saveMembers(members.map(member=>member.id===id?{...member,...change}:member));
  const submitInvite=(event:FormEvent)=>{
    event.preventDefault();const errors:Record<string,string>={};
    if(!form.name.trim())errors.name='请输入姓名';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))errors.email='请输入有效邮箱';
    else if(members.some(member=>member.email.toLowerCase()===form.email.trim().toLowerCase()))errors.email='该邮箱已加入团队';
    setInviteErrors(errors);if(Object.keys(errors).length)return;
    if(saveMembers([...members,{...form,id:crypto.randomUUID(),name:form.name.trim(),email:form.email.trim(),lastActive:'尚未访问',active:true}])){setInvite(false);setForm({name:'',email:'',role:'协作者'});completeInvite();}
  };
  const submitProfile=(event:FormEvent)=>{
    event.preventDefault();const errors:Record<string,string>={};if(!draft.name.trim())errors.name='请输入姓名';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))errors.email='请输入有效邮箱';setProfileErrors(errors);if(!Object.keys(errors).length&&saveProfile(draft))complete();
  };
  const shown=members.filter(member=>(member.name+' '+member.email+' '+member.role).toLowerCase().includes(query.toLowerCase()));
  return <><style>{navCss+'\n'+switchCss}</style><div className={classes.teamShell}>
    <nav className={nav.navbar} aria-label="团队设置"><Text fw={650} size="lg" mb="xl">北岸工作室</Text><SegmentedControl value={panel==='profile'?'personal':'team'} onChange={value=>setPanel(value==='personal'?'profile':'members')} fullWidth data={[{label:'团队',value:'team'},{label:'个人',value:'personal'}]}/><div className={nav.navbarMain}>{menu.filter(item=>panel==='profile'?item.id==='profile':item.id!=='profile').map(item=><button type="button" className={nav.link} data-active={panel===item.id||undefined} aria-current={panel===item.id?'page':undefined} key={item.id} onClick={()=>setPanel(item.id)}><item.icon className={nav.linkIcon} stroke={1.5}/><span>{item.label}</span></button>)}</div><div className={nav.footer}><Group gap="sm"><Avatar color="blue" radius="xl">林</Avatar><Text size="sm">{profile.name}</Text></Group></div></nav>
    <main className={classes.workspace}><div className={classes.section}><header className={classes.heading}><h1>{menu.find(item=>item.id===panel)!.label}</h1></header>
      {panel==='members'&&<><div className={classes.toolbar}><TextInput aria-label="搜索成员" placeholder="搜索成员" leftSection={<IconSearch size={17}/>} value={query} onChange={event=>setQuery(event.currentTarget.value)}/><Button data-action-role="primary" leftSection={inviteDone?<IconCheck size={17}/>:<IconUserPlus size={17}/>} onClick={()=>{setInvite(true);setInviteErrors({});}}>{inviteDone?'已添加':'添加成员'}</Button></div><Table.ScrollContainer minWidth={680}><Table verticalSpacing="md" highlightOnHover><Table.Thead><Table.Tr><Table.Th>成员</Table.Th><Table.Th>权限</Table.Th><Table.Th>最近访问</Table.Th><Table.Th>状态</Table.Th><Table.Th><span style={{position:'absolute',width:1,height:1,overflow:'hidden'}}>操作</span></Table.Th></Table.Tr></Table.Thead><Table.Tbody>{shown.map(member=><Table.Tr key={member.id}><Table.Td><Group gap="sm"><Avatar size={40} color="blue" radius={40}>{member.name.slice(0,1)}</Avatar><div><Text fw={550}>{member.name}</Text><Text size="sm" c="dimmed">{member.email}</Text></div></Group></Table.Td><Table.Td><Select data={['管理员','协作者','访客']} value={member.role} onChange={role=>role&&persistMember(member.id,{role})} variant="unstyled" allowDeselect={false} aria-label={member.name+'权限'} w={110}/></Table.Td><Table.Td>{member.lastActive}</Table.Td><Table.Td><Badge color={member.active?'blue':'gray'} variant="light">{member.active?'已启用':'已停用'}</Badge></Table.Td><Table.Td><ActionIcon variant="subtle" color={member.active?'gray':'blue'} aria-label={(member.active?'停用':'启用')+member.name} onClick={()=>persistMember(member.id,{active:!member.active})}>{member.active?<IconUserOff size={19}/>:<IconUserCheck size={19}/>}</ActionIcon></Table.Td></Table.Tr>)}</Table.Tbody></Table></Table.ScrollContainer>{!shown.length&&<Text mt="xl" ta="center">没有匹配的成员</Text>}{memberError&&<p className={classes.error} role="alert">{memberError}</p>}</>}
      {panel==='notifications'&&<Card withBorder radius="md" p="xl" className={switches.card}>{([{id:'messages',title:'私信通知'},{id:'review',title:'评审请求'},{id:'comments',title:'评论回复'},{id:'weekly',title:'每周汇总'}] as const).map(item=><Group justify="space-between" className={switches.item} wrap="nowrap" gap="xl" key={item.id}><Text>{item.title}</Text><Switch checked={notifications[item.id]} onChange={event=>saveNotifications({...notifications,[item.id]:event.currentTarget.checked})} className={switches.switch} size="md" aria-label={item.title}/></Group>)}{notificationError&&<p className={classes.error} role="alert">{notificationError}</p>}</Card>}
      {panel==='profile'&&<div className={classes.profileGrid}><Paper radius="md" withBorder p="lg" bg="var(--mantine-color-body)"><Avatar size={100} radius={100} mx="auto" color="blue">{profile.name.slice(0,1)}</Avatar><Text ta="center" fz="lg" fw={550} mt="md">{profile.name}</Text><Text ta="center" c="dimmed" mt={6}>{profile.title}</Text><Button variant="default" fullWidth mt="xl" leftSection={<IconMail size={17}/>} onClick={()=>{setDraft(profile);setProfileErrors({});}}>恢复资料</Button></Paper><form className={classes.profileForm} onSubmit={submitProfile} noValidate><TextInput label="姓名" value={draft.name} onChange={event=>setDraft({...draft,name:event.currentTarget.value})} error={profileErrors.name}/><TextInput label="邮箱" type="email" value={draft.email} onChange={event=>setDraft({...draft,email:event.currentTarget.value})} error={profileErrors.email}/><TextInput label="职位" value={draft.title} onChange={event=>setDraft({...draft,title:event.currentTarget.value})}/><Textarea label="个人介绍" minRows={3} autosize value={draft.bio} onChange={event=>setDraft({...draft,bio:event.currentTarget.value})}/><Group justify="flex-end"><Button data-action-role="primary" type="submit" leftSection={saved?<IconCheck size={17}/>:undefined}>{saved?'已保存':'保存资料'}</Button></Group>{profileError&&<p className={classes.error} role="alert">{profileError}</p>}</form></div>}
    </div></main>
  </div><FrameModal opened={invite} onClose={()=>setInvite(false)} title="添加成员" centered><form onSubmit={submitInvite} noValidate><Stack gap="lg"><TextInput label="姓名" value={form.name} onChange={event=>setForm({...form,name:event.currentTarget.value})} error={inviteErrors.name} data-autofocus/><TextInput label="邮箱" type="email" value={form.email} onChange={event=>setForm({...form,email:event.currentTarget.value})} error={inviteErrors.email}/><Select label="权限" value={form.role} data={['管理员','协作者','访客']} allowDeselect={false} onChange={role=>role&&setForm({...form,role})}/>{memberError&&<p className={classes.error} role="alert">{memberError}</p>}<Group justify="flex-end"><Button data-action-role="secondary" variant="default" onClick={()=>setInvite(false)}>取消</Button><Button data-action-role="primary" type="submit">添加成员</Button></Group></Stack></form></FrameModal></>;
}

export default function TeamPreset(){return <MantineScope><TeamContent/></MantineScope>;}
