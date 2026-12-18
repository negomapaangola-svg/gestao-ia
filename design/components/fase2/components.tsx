import React, { useState } from 'react';
import { Icon, IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant; fullWidth?: boolean; loading?: boolean; leadingIcon?: IconName;
}
export function Button({ variant='primary', fullWidth=false, loading=false, disabled, leadingIcon, children, className='', ...props }: ButtonProps) {
  const cls='gia-button gia-button--'+variant+(fullWidth?' gia-button--full':'')+(className?' '+className:'');
  return <button {...props} disabled={disabled||loading} aria-busy={loading||undefined} className={cls}>
    {loading?<span className="gia-spinner" aria-hidden="true"/>:leadingIcon?<Icon name={leadingIcon} aria-hidden="true"/>:null}
    <span>{loading?'Aguarde…':children}</span>
  </button>;
}
export function IconButton({ name, label, className='', ...props }: {name:IconName;label:string}&React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} type={props.type||'button'} aria-label={label} className={'gia-icon-button'+(className?' '+className:'')}><Icon name={name} label={label}/></button>;
}
export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label:string; hint?:string; error?:string; prefix?:string; }
export function Field({ label,hint,error,prefix,id,className='',...props }:FieldProps) {
  const fieldId=id||'gia-'+React.useId();
  return <div className={'gia-field'+(error?' is-error':'')+(className?' '+className:'')}>
    <label htmlFor={fieldId}>{label}</label>
    <div className="gia-input-wrap">{prefix?<span className="gia-prefix">{prefix}</span>:null}<input id={fieldId} aria-invalid={!!error} aria-describedby={error?fieldId+'-error':hint?fieldId+'-hint':undefined} {...props}/></div>
    {error?<small id={fieldId+'-error'} className="gia-error">{error}</small>:hint?<small id={fieldId+'-hint'} className="gia-hint">{hint}</small>:null}
  </div>;
}
export function TextField(props:Omit<FieldProps,'type'>){return <Field {...props} type="text"/>;}
export function MoneyField(props:Omit<FieldProps,'type'|'prefix'>){return <Field {...props} type="text" inputMode="decimal" prefix="Kz"/>;}
export function SearchField(props:Omit<FieldProps,'type'>){return <Field {...props} type="search"/>;}
export function DateField(props:Omit<FieldProps,'type'>){return <Field {...props} type="date"/>;}
export function SelectField({label,options,hint,error,...props}:{label:string;options:string[];hint?:string;error?:string}&React.SelectHTMLAttributes<HTMLSelectElement>){
  const id=props.id||'gia-'+React.useId();
  return <div className={'gia-field'+(error?' is-error':'')}><label htmlFor={id}>{label}</label><select id={id} aria-invalid={!!error} aria-describedby={error?id+'-error':hint?id+'-hint':undefined} {...props}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>{error?<small id={id+'-error'} className="gia-error">{error}</small>:hint?<small id={id+'-hint'} className="gia-hint">{hint}</small>:null}</div>;
}
export function ToggleField({label,defaultChecked=false,hint}:{label:string;defaultChecked?:boolean;hint?:string}){
  const [checked,setChecked]=useState(defaultChecked);
  return <label className="gia-choice gia-toggle"><span><strong>{label}</strong>{hint?<small className="gia-hint">{hint}</small>:null}</span><input type="checkbox" role="switch" checked={checked} onChange={e=>setChecked(e.target.checked)}/><span className="gia-toggle-track" aria-hidden="true"/></label>;
}
export function CheckboxField({label,defaultChecked=false,error}:{label:string;defaultChecked?:boolean;error?:string}){
  const [checked,setChecked]=useState(defaultChecked);
  return <div className="gia-field"><label className="gia-choice"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/><span>{label}</span></label>{error?<small className="gia-error">{error}</small>:null}</div>;
}
export function RadioGroup({label,options}:{label:string;options:string[]}){
  const [value,setValue]=useState(options[0]);const name=React.useId();
  return <fieldset className="gia-field gia-radio-group"><legend>{label}</legend><div>{options.map(o=><label className={'gia-radio'+(value===o?' is-selected':'')} key={o}><input type="radio" name={name} checked={value===o} onChange={()=>setValue(o)}/>{o}</label>)}</div></fieldset>;
}
export function BottomAction({children,...props}:ButtonProps){return <div className="gia-action-dock"><Button {...props} variant="primary" fullWidth>{children}</Button></div>;}
export function NumberCard({label,value,note}:{label:string;value:string;note?:string}){return <article className="gia-number-card"><span>{label}</span><strong className="gia-money">{value}</strong>{note?<small>{note}</small>:null}</article>;}
export function DashboardSummary({sales='84.500 Kz',profit='21.300 Kz',cash='46.000 Kz',onNewSale}:{sales?:string;profit?:string;cash?:string;onNewSale?:()=>void}){
  return <section className="gia-panel gia-dashboard"><div className="gia-metric-grid"><NumberCard label="Vendas hoje" value={sales}/><NumberCard label="Lucro hoje" value={profit} note="Valor apurado"/><NumberCard label="Caixa" value={cash}/></div><Button fullWidth leadingIcon="adicionar" onClick={onNewSale}>Nova venda</Button></section>;
}
export function ProductRow({name,quantity,total}:{name:string;quantity:string;total:string}){return <div className="gia-product-row"><div><strong>{name}</strong><small>Quantidade: {quantity}</small></div><strong className="gia-money">{total}</strong></div>;}
export function QuantityStepper({value:initial=1,min=1,onChange}:{value?:number;min?:number;onChange?:(n:number)=>void}){
  const [value,setValue]=useState(initial);const update=(n:number)=>{const next=Math.max(min,n);setValue(next);onChange?.(next);};
  return <div className="gia-stepper"><button type="button" aria-label="Diminuir quantidade" onClick={()=>update(value-1)} disabled={value<=min}>−</button><output aria-live="polite">{value}</output><button type="button" aria-label="Aumentar quantidade" onClick={()=>update(value+1)}>+</button></div>;
}
export type PaymentMethod='Dinheiro'|'TPA'|'Transferência'|'Fiado';
export function PaymentSelector({value:initial='Dinheiro',onChange}:{value?:PaymentMethod;onChange?:(v:PaymentMethod)=>void}){
  const [value,setValue]=useState<PaymentMethod>(initial);const groupName=React.useId();const methods:PaymentMethod[]=['Dinheiro','TPA','Transferência','Fiado'];const icons:IconName[]=['dinheiro','tpa','transferencia','fiado'];
  return <fieldset className="gia-field gia-radio-group"><legend>Forma de pagamento</legend><div className="gia-payment-grid">{methods.map((m,i)=><label key={m} className={'gia-payment'+(value===m?' is-selected':'')}><input type="radio" name={groupName} checked={value===m} onChange={()=>{setValue(m);onChange?.(m);}}/><Icon name={icons[i]}/>{m}</label>)}</div></fieldset>;
}
export function SplitPayment({total=12000,cash=10000,card=5000}:{total?:number;cash?:number;card?:number}){
  const paid=cash+card;const change=Math.max(0,paid-total);const remaining=Math.max(0,total-paid);
  return <section className="gia-panel gia-stack"><h3>Pagamento dividido</h3><div className="gia-summary-row"><span>Total</span><strong className="gia-money">{formatKz(total)}</strong></div><div className="gia-summary-row"><span>Dinheiro</span><strong className="gia-money">{formatKz(cash)}</strong></div><div className="gia-summary-row"><span>TPA</span><strong className="gia-money">{formatKz(card)}</strong></div><div className="gia-summary-row gia-summary-total"><span>{remaining?'Falta pagar':'Troco'}</span><strong className="gia-money">{formatKz(remaining||change)}</strong></div></section>;
}
export function DebtSummary({due=12000,paid=5000}:{due?:number;paid?:number}){
  const remaining=Math.max(0,due-paid);const progress=due>0?Math.min(100,paid/due*100):0;
  return <section className="gia-panel gia-stack"><h3>Fiado de Maria</h3><div className="gia-debt-grid"><div><span>Deve</span><strong className="gia-money">{formatKz(due)}</strong></div><div><span>Pago</span><strong className="gia-money">{formatKz(paid)}</strong></div><div><span>Falta</span><strong className="gia-money">{formatKz(remaining)}</strong></div></div><div className="gia-progress" role="progressbar" aria-label="Percentagem da dívida paga" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:progress+'%'}}/></div><small>{Math.round(progress)}% pago</small></section>;
}
export function CashClose({system=50000,initialCounted=47000}:{system?:number;initialCounted?:number}){
  const [counted,setCounted]=useState(String(initialCounted));const difference=(Number(counted)||0)-system;const label=difference===0?'Diferença zero':difference<0?'Falta':'Excesso';
  return <section className="gia-panel gia-stack"><h3>Fecho do caixa</h3><div className="gia-debt-grid gia-cash-grid"><div><span>Sistema</span><strong className="gia-money">{formatKz(system)}</strong></div><div><label htmlFor="gia-counted">Contado</label><input id="gia-counted" className="gia-count-input" inputMode="numeric" value={counted} onChange={e=>setCounted(e.target.value.replace(/[^0-9]/g,''))}/></div><div><span>Diferença</span><strong className="gia-money" aria-live="polite">{formatKz(Math.abs(difference))}</strong></div></div><p className="gia-status-note" aria-live="polite">{label}{difference<0?' no caixa':difference>0?' no caixa':''}</p></section>;
}
export function ListRow({title,subtitle,value,icon='clientes'}:{title:string;subtitle:string;value:string;icon?:IconName}){
  return <div className="gia-list-row"><span className="gia-list-icon"><Icon name={icon}/></span><span className="gia-list-copy"><strong>{title}</strong><small>{subtitle}</small></span><strong className="gia-money">{value}</strong></div>;
}
export type StatusKind='stock'|'missing'|'expiry'|'stale'|'overdue'|'paid';
export function StatusTag({status}:{status:StatusKind}){
  const labels:Record<StatusKind,string>={stock:'Em stock',missing:'Em falta',expiry:'Validade próxima',stale:'Parado',overdue:'Em atraso',paid:'Pago'};
  return <span className={'gia-tag gia-tag--'+status}>{labels[status]}</span>;
}
export function NumericKeypad({onValue}:{onValue?:(value:string)=>void}){
  const [value,setValue]=useState('');const keys=['1','2','3','4','5','6','7','8','9','00','0','⌫'];
  const press=(key:string)=>{const next=key==='⌫'?value.slice(0,-1):value+key;setValue(next);onValue?.(next);};
  return <div className="gia-keypad" aria-label="Teclado numérico">{keys.map(key=><button type="button" key={key} onClick={()=>press(key)} aria-label={key==='⌫'?'Apagar último algarismo':key}>{key}</button>)}<output className="gia-keypad-value gia-money" aria-live="polite">{formatKz(Number(value)||0)}</output></div>;
}
export function formatKz(value:number){return String(Math.round(Math.abs(value))).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' Kz';}
