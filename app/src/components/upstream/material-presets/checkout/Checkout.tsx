import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { ChevronLeftRounded as ChevronLeftRoundedIcon } from '../icons';
import { ChevronRightRounded as ChevronRightRoundedIcon } from '../icons';
import AddressForm from './components/AddressForm';
import Info from './components/Info';
import InfoMobile from './components/InfoMobile';
import PaymentForm from './components/PaymentForm';
import Review from './components/Review';
import MaterialFrame from '../MaterialFrame';
import { usePresetState } from '../../../presets/PresetPrimitives';
import { initialAddress, initialPayment, subtotal, total, type ShippingAddress, type PaymentDetails, type CheckoutDraft } from './model';
import { PackageCheck } from 'lucide-react';
import ColorModeIconDropdown from '../shared-theme/ColorModeIconDropdown';

const steps = ['收货信息', '付款方式', '核对订单'];
export default function Checkout() {
  const [draft, setDraft] = usePresetState<CheckoutDraft>('material-checkout', { address: initialAddress, step: 0, orderId: null });
  const [activeStep, setActiveStep] = React.useState(draft.orderId ? 3 : Math.min(draft.step, 1));
  const [payment, setPayment] = React.useState<PaymentDetails>(initialPayment);
  const [addressErrors, setAddressErrors] = React.useState<Partial<Record<keyof ShippingAddress, string>>>({});
  const [paymentErrors, setPaymentErrors] = React.useState<Partial<Record<keyof PaymentDetails, string>>>({});
  const [saving, setSaving] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const moveTo = (step: number) => { setActiveStep(step); setDraft(current => ({ ...current, step })); };
  const focusError = (prefix: string, key: string) => requestAnimationFrame(() => root.current?.ownerDocument.getElementById(prefix + key)?.focus());
  const handleNext = () => {
    if (activeStep === 0) {
      const errors: Partial<Record<keyof ShippingAddress, string>> = {};
      const labels = { firstName: '名字', lastName: '姓氏', address1: '收货地址', city: '城市', state: '省份', zip: '邮政编码', country: '国家或地区' };
      for (const key of Object.keys(labels) as (keyof typeof labels)[]) if (!draft.address[key].trim()) errors[key] = '请输入' + labels[key];
      if (draft.address.country === '中国' && draft.address.zip && !/^\d{6}$/.test(draft.address.zip)) errors.zip = '请输入六位邮政编码';
      setAddressErrors(errors);
      const first = Object.keys(errors)[0];
      if (first) { focusError('shipping-', first); return; }
    }
    if (activeStep === 1 && payment.method === 'card') {
      const errors: Partial<Record<keyof PaymentDetails, string>> = {};
      if (!/^\d{16}$/.test(payment.cardNumber.replace(/\s/g, ''))) errors.cardNumber = '请输入十六位卡号';
      if (!payment.holder.trim()) errors.holder = '请输入持卡人姓名';
      const expiry = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(payment.expiry);
      if (!expiry || new Date(2000 + Number(expiry[2]), Number(expiry[1])) <= new Date()) errors.expiry = '请输入有效日期';
      if (!/^\d{3,4}$/.test(payment.cvv)) errors.cvv = '请输入三至四位安全码';
      setPaymentErrors(errors);
      const first = Object.keys(errors)[0];
      if (first) { focusError('payment-', first); return; }
    }
    if (activeStep === 2) {
      setSaving(true);
      window.setTimeout(() => {
        const orderId = 'BA-' + Date.now().toString(36).toUpperCase();
        setDraft(current => ({ ...current, orderId, step: 3 }));
        setPayment(initialPayment);
        setActiveStep(3);
        setSaving(false);
      }, 350);
      return;
    }
    moveTo(activeStep + 1);
  };
  const handleBack = () => moveTo(Math.max(0, activeStep - 1));
  const content = activeStep === 0
    ? <AddressForm value={draft.address} onChange={address => { setDraft(current => ({ ...current, address })); setAddressErrors({}); }} errors={addressErrors} />
    : activeStep === 1
    ? <PaymentForm value={payment} onChange={value => { setPayment(value); setPaymentErrors({}); }} errors={paymentErrors} />
    : <Review address={draft.address} payment={payment} />;
  return (
    <MaterialFrame>
      <div ref={root}>
      <Box sx={{ position: 'fixed', top: '1rem', right: '1rem' }}>
        <ColorModeIconDropdown />
      </Box>

      <Grid
        container
        sx={{
          height: {
            xs: '100%',
            sm: 'calc(100dvh - var(--template-frame-height, 0px))',
          },
          mt: {
            xs: 4,
            sm: 0,
          },
        }}
      >
        <Grid
          size={{ xs: 12, sm: 5, lg: 4 }}
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            backgroundColor: 'background.paper',
            borderRight: { sm: 'none', md: '1px solid' },
            borderColor: { sm: 'none', md: 'divider' },
            alignItems: 'start',
            pt: 16,
            px: 10,
            gap: 4,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-.04em' }}>北岸</Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              width: '100%',
              maxWidth: 500,
            }}
          >
            <Info totalPrice={activeStep >= 2 ? total : subtotal} />
          </Box>
        </Grid>
        <Grid
          size={{ sm: 12, md: 7, lg: 8 }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '100%',
            width: '100%',
            backgroundColor: { xs: 'transparent', sm: 'background.default' },
            alignItems: 'start',
            pt: { xs: 0, sm: 16 },
            px: { xs: 2, sm: 10 },
            gap: { xs: 4, md: 8 },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: { sm: 'space-between', md: 'flex-end' },
              alignItems: 'center',
              width: '100%',
              maxWidth: { sm: '100%', md: 600 },
            }}
          >
            <Box
              sx={{
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexGrow: 1,
              }}
            >
              <Stepper
                id="desktop-stepper"
                activeStep={activeStep}
                sx={{ width: '100%', height: 40 }}
              >
                {steps.map((label) => (
                  <Step
                    sx={{ ':first-child': { pl: 0 }, ':last-child': { pr: 0 } }}
                    key={label}
                  >
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
            </Box>
          </Box>
          <Card sx={{ display: { xs: 'flex', md: 'none' }, width: '100%' }}>
            <CardContent
              sx={{
                display: 'flex',
                width: '100%',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <Typography variant="subtitle2" gutterBottom>
                  订单总额
                </Typography>
                <Typography variant="body1">
                  {activeStep >= 2 ? total : subtotal}
                </Typography>
              </div>
              <InfoMobile totalPrice={activeStep >= 2 ? total : subtotal} />
            </CardContent>
          </Card>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              width: '100%',
              maxWidth: { sm: '100%', md: 600 },
              maxHeight: '720px',
              gap: { xs: 5, md: 'none' },
            }}
          >
            <Stepper
              id="mobile-stepper"
              activeStep={activeStep}
              alternativeLabel
              sx={{ display: { sm: 'flex', md: 'none' } }}
            >
              {steps.map((label) => (
                <Step
                  sx={{
                    ':first-child': { pl: 0 },
                    ':last-child': { pr: 0 },
                    '& .MuiStepConnector-root': { top: { xs: 6, sm: 12 } },
                  }}
                  key={label}
                >
                  <StepLabel
                    sx={{ '.MuiStepLabel-labelContainer': { maxWidth: '70px' } }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
            {activeStep === steps.length ? (
              <Stack spacing={3} useFlexGap>
                <PackageCheck size={48} strokeWidth={1.4} />
                <Typography variant="h4" component="h1">订单已保存</Typography>
                <Typography variant="body1">{draft.orderId}</Typography>
                <Typography variant="h5">{total}</Typography>
                <Typography>{draft.address.lastName}{draft.address.firstName} · {draft.address.city}</Typography>
                <Button variant="contained" onClick={() => { setDraft(current => ({ ...current, step: 0, orderId: null })); setPayment(initialPayment); setActiveStep(0); }} sx={{ alignSelf: 'start', width: { xs: '100%', sm: 'auto' } }}>新建订单</Button>
              </Stack>
            ) : (
              <React.Fragment>
                {content}
                <Box
                  sx={[
                    {
                      display: 'flex',
                      flexDirection: { xs: 'column-reverse', sm: 'row' },
                      alignItems: 'end',
                      flexGrow: 1,
                      gap: 1,
                      pb: { xs: 12, sm: 0 },
                      mt: { xs: 2, sm: 0 },
                      mb: '60px',
                    },
                    activeStep !== 0
                      ? { justifyContent: 'space-between' }
                      : { justifyContent: 'flex-end' },
                  ]}
                >
                  {activeStep !== 0 && (
                    <Button
                      data-action-role="secondary"
                      startIcon={<ChevronLeftRoundedIcon />}
                      onClick={handleBack}
                      variant="text"
                      sx={{ display: { xs: 'none', sm: 'flex' } }}
                    >
                      上一步
                    </Button>
                  )}
                  {activeStep !== 0 && (
                    <Button
                      data-action-role="secondary"
                      startIcon={<ChevronLeftRoundedIcon />}
                      onClick={handleBack}
                      variant="outlined"
                      fullWidth
                      sx={{ display: { xs: 'flex', sm: 'none' } }}
                    >
                      上一步
                    </Button>
                  )}
                  <Button
                    data-action-role="primary"
                    variant="contained"
                    endIcon={<ChevronRightRoundedIcon />}
                    onClick={handleNext}
                    disabled={saving}
                    aria-busy={saving}
                    sx={{ width: { xs: '100%', sm: 'fit-content' } }}
                  >
                    {saving ? '正在保存' : activeStep === steps.length - 1 ? '提交订单' : '下一步'}
                  </Button>
                </Box>
              </React.Fragment>
            )}
          </Box>
        </Grid>
      </Grid>
    </div>
    </MaterialFrame>
  );
}
