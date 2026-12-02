import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Divider from '@mui/material/Divider';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import { styled } from '@mui/material/styles';
import MaterialFrame from '../MaterialFrame';
import { usePresetState } from '../../../presets/PresetPrimitives';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Avatar from '@mui/material/Avatar';
import { Eye, EyeOff, Check, ArrowRight } from 'lucide-react';
import ColorModeIconDropdown from '../shared-theme/ColorModeIconDropdown';

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: 'auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '450px',
  },
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100dvh',
  position: 'relative',
  isolation: 'isolate',
  padding: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    backgroundImage:
      'radial-gradient(ellipse at 50% 50%, hsl(210, 100%, 97%), hsl(0, 0%, 100%))',
    backgroundRepeat: 'no-repeat',
    ...theme.applyStyles('dark', {
      backgroundImage:
        'radial-gradient(at 50% 50%, hsla(210, 100%, 16%, 0.5), hsl(220, 30%, 5%))',
    }),
  },
}));

type LocalAccount = { name: string; email: string; remember: boolean; signedIn: boolean };
export default function SignIn() {
  const [account, setAccount] = usePresetState<LocalAccount>('material-signin', { name: '', email: '', remember: false, signedIn: false });
  const [session, setSession] = React.useState(account.signedIn && account.remember);
  const [email, setEmail] = React.useState(account.email);
  const [password, setPassword] = React.useState('');
  const [remember, setRemember] = React.useState(account.remember);
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(account.name);
  const [saved, setSaved] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const focusField = (id: string) => requestAnimationFrame(() => root.current?.ownerDocument.getElementById(id)?.focus());
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = '请输入有效邮箱';
    if (password.length < 6) next.password = '密码至少六位';
    setErrors(next);
    if (next.email || next.password) { focusField(next.email ? 'signin-email' : 'signin-password'); return; }
    const displayName = account.name || email.split('@')[0];
    setAccount({ email: email.trim(), name: displayName, remember, signedIn: remember });
    setName(displayName);
    setPassword('');
    setShowPassword(false);
    setSession(true);
  };
  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) { focusField('profile-name'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErrors({ email: '请输入有效邮箱' }); focusField('profile-email'); return; }
    setAccount(current => ({ ...current, name: name.trim(), email: email.trim() }));
    setSaved(true);
    window.setTimeout(() => { setSaved(false); setEditing(false); }, 900);
  };
  return (
    <MaterialFrame>
      <SignInContainer ref={root} direction="column" sx={{ justifyContent: 'space-between' }}>
        <Box sx={{ position: 'fixed', top: '1rem', right: '1rem' }}><ColorModeIconDropdown /></Box>
        <Card variant="outlined">
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-.04em' }}>北岸</Typography>
          <Typography component="h1" variant="h4" sx={{ width: '100%', fontSize: 'clamp(2rem, 10vw, 2.15rem)' }}>
            {session ? editing ? '编辑资料' : '我的账户' : '登录'}
          </Typography>
          {session ? editing ? (
            <Box data-prescription-group component="form" onSubmit={handleSave} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControl><FormLabel htmlFor="profile-name">姓名</FormLabel><TextField id="profile-name" value={name} onChange={event => setName(event.target.value)} autoComplete="name" required autoFocus fullWidth /></FormControl>
              <FormControl><FormLabel htmlFor="profile-email">邮箱</FormLabel><TextField id="profile-email" value={email} onChange={event => { setEmail(event.target.value); setErrors({}); }} type="email" autoComplete="email" error={!!errors.email} helperText={errors.email} fullWidth required /></FormControl>
              <Button data-action-role="primary" type="submit" variant="contained" startIcon={saved ? <Check size={18} /> : undefined}>{saved ? '已保存' : '保存资料'}</Button>
              <Button data-action-role="secondary" onClick={() => { setEditing(false); setName(account.name); setEmail(account.email); setErrors({}); }}>取消</Button>
            </Box>
          ) : (
            <Stack spacing={3}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center', py: 2 }}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>{account.name.slice(0, 1).toUpperCase()}</Avatar>
                <Box><Typography variant="h6">{account.name}</Typography><Typography sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{account.email}</Typography></Box>
              </Stack>
              <Divider />
              <Button variant="contained" onClick={() => setEditing(true)}>编辑资料</Button>
              <Button variant="outlined" onClick={() => { setSession(false); setAccount(current => ({ ...current, signedIn: false })); setPassword(''); }}>退出登录</Button>
            </Stack>
          ) : (
            <Box data-prescription-group component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 2 }}>
              <FormControl>
                <FormLabel htmlFor="signin-email">邮箱</FormLabel>
                <TextField error={!!errors.email} helperText={errors.email} id="signin-email" type="email" name="email" value={email} onChange={event => { setEmail(event.target.value); setErrors(current => ({ ...current, email: undefined })); }} placeholder="name@example.com" autoComplete="email" autoFocus required fullWidth variant="outlined" />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor="signin-password">密码</FormLabel>
                <TextField error={!!errors.password} helperText={errors.password} name="password" placeholder="输入密码" type={showPassword ? 'text' : 'password'} id="signin-password" value={password} onChange={event => { setPassword(event.target.value); setErrors(current => ({ ...current, password: undefined })); }} autoComplete="current-password" required fullWidth variant="outlined" slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton edge="end" sx={{border:0,boxShadow:'none',background:'transparent'}} aria-label={showPassword ? '隐藏密码' : '显示密码'} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</IconButton></InputAdornment> } }} />
              </FormControl>
              <FormControlLabel control={<Checkbox checked={remember} onChange={event => setRemember(event.target.checked)} color="primary" />} label="保持登录" />
              <Button data-action-role="primary" type="submit" fullWidth variant="contained" endIcon={<ArrowRight size={18} />}>登录</Button>
            </Box>
          )}
        </Card>
      </SignInContainer>
    </MaterialFrame>
  );
}
