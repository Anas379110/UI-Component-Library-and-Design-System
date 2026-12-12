import {useEffect,useId,useState} from 'react';
import type {FormEvent} from 'react';
import type {Meta,StoryObj} from '@storybook/react-vite';
import {Theme,Panel,Button} from './components';
import {ErrorSummary,InlineError,StepIndicator,FormActions,StatusMessage} from './patterns';
import styles from './gallery.module.scss';

function Validation({arabic=false}:{arabic?:boolean}){
  const t=arabic?{title:'بيانات الملف',progress:'مراحل الإعداد',start:'البداية',details:'البيانات',review:'المراجعة',done:'مكتملة',current:'الحالية',email:'البريد الإلكتروني',error:'أدخل بريداً إلكترونياً صالحاً.',summary:'تحقّق من البيانات',submit:'تابع إلى المراجعة',reset:'امسح البيانات',saved:'البيانات جاهزة للمراجعة'}:{title:'Profile details',progress:'Setup steps',start:'Start',details:'Details',review:'Review',done:'Complete',current:'Current',email:'Email address',error:'Enter a valid email address.',summary:'Check your details',submit:'Continue to review',reset:'Clear details',saved:'Details ready to review'};
  const email=useId();const error=`${email}-error`,summary=`${email}-summary`;
  const [showError,setShowError]=useState(false),[review,setReview]=useState(false);
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const field=e.currentTarget.elements.namedItem('email');if(!(field instanceof HTMLInputElement))return;const ok=field.validity.valid;setShowError(!ok);setReview(ok);if(!ok&&showError)e.currentTarget.ownerDocument.getElementById(summary)?.focus();}
  useEffect(()=>{if(showError)document.getElementById(summary)?.focus();},[showError,summary]);
  return <Theme mode={arabic?'dark':'light'} lang={arabic?'ar':'en'} dir={arabic?'rtl':'ltr'}><main className={styles.container}><h1>{t.title}</h1><div className={styles.stack}>
    <StepIndicator label={t.progress} current={review?'review':'details'} steps={[{id:'start',name:t.start,status:t.done},{id:'details',name:t.details,status:review?t.done:t.current},{id:'review',name:t.review,status:review?t.current:undefined}]}/>
    <Panel title={t.details}><form className={styles.stack} noValidate onSubmit={submit} onReset={()=>{setShowError(false);setReview(false)}}>
      <ErrorSummary id={summary} title={t.summary} items={showError?[{target:email,message:t.error}]:[]}/>
      <div className="fu-field"><label htmlFor={email}>{t.email}</label><input id={email} name="email" type="email" autoComplete="email" required aria-invalid={showError||undefined} aria-describedby={showError?error:undefined} onChange={()=>{setShowError(false);setReview(false)}}/>{showError&&<InlineError id={error}>{t.error}</InlineError>}</div>
      <FormActions><Button type="submit">{t.submit}</Button><Button variant="secondary" type="reset">{t.reset}</Button></FormActions>
      {review&&<StatusMessage>{t.saved}</StatusMessage>}
    </form></Panel>
  </div></main></Theme>;
}
const meta={title:'Field UI/Validation',component:Validation} satisfies Meta<typeof Validation>;
export default meta;
export const English:StoryObj<typeof meta>={};
export const Arabic:StoryObj<typeof meta>={args:{arabic:true}};
