export type ShippingAddress={firstName:string;lastName:string;address1:string;address2:string;city:string;state:string;zip:string;country:string};
export type PaymentDetails={method:'card'|'bank';cardNumber:string;holder:string;expiry:string;cvv:string};
export const initialAddress:ShippingAddress={firstName:'',lastName:'',address1:'',address2:'',city:'',state:'',zip:'',country:'中国'};
export const initialPayment:PaymentDetails={method:'card',cardNumber:'',holder:'',expiry:'',cvv:''};
export type CheckoutDraft={address:ShippingAddress;step:number;orderId:string|null};
export const checkoutProducts=[{name:'专业版订阅',desc:'月度订阅',price:'¥150.00'},{name:'专属支持',desc:'包含在专业版内',price:'已包含'},{name:'开发套件',desc:'硬件与配件',price:'¥699.00'},{name:'网站模板授权',desc:'单项目使用',price:'¥499.00'}];
export const subtotal='¥1,348.00',shipping='¥20.00',total='¥1,368.00';
