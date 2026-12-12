import {useState} from 'react';
import type {Meta,StoryObj} from '@storybook/react-vite';
import {Theme,Panel} from './components';
import {CountedTextArea,ToggleButton,ChipList,QuoteBlock} from './patterns';
import styles from './gallery.module.scss';
function Review({arabic=false}:{arabic?:boolean}){
  const [value,setValue]=useState(''),[reference,setReference]=useState(false);
  const n=new Intl.NumberFormat(arabic?'ar-SY':'en');
  const t=arabic?{title:'مذكرة المراجعة',topics:'المواضيع',keyboard:'لوحة المفاتيح',contrast:'التباين',field:'الملاحظة',help:'اكتب ملاحظتك للمراجعة. لا تُرسل هذه البيانات.',toggle:'اعرض المرجع',quote:'يمكن تشغيل وظائف المحتوى باستخدام واجهة لوحة المفاتيح.',source:'WCAG 2.2: معيار لوحة المفاتيح',count:(a:string,b:string)=>`${a} من ${b} وحدة نصية`}:{title:'Review note',topics:'Topics',keyboard:'Keyboard',contrast:'Contrast',field:'Note',help:'Write a note for review. This data is not submitted.',toggle:'Show reference',quote:'All functionality of the content is operable through a keyboard interface …',source:'WCAG 2.2: Keyboard criterion',count:(a:string,b:string)=>`${a} of ${b} text units`};
  return <Theme mode={arabic?'dark':'light'} dir={arabic?'rtl':'ltr'} lang={arabic?'ar':'en'}><main className={styles.container}><h1>{t.title}</h1><div className={styles.stack}>
    <ChipList label={t.topics} items={[{id:'keyboard',text:t.keyboard},{id:'contrast',text:t.contrast}]}/>
    <Panel title={t.field}><div className={styles.stack}><p id="note-help">{t.help}</p><CountedTextArea label={t.field} aria-describedby="note-help" value={value} maxLength={80} formatCount={(c,m)=>t.count(n.format(c),n.format(m))} onChange={setValue}/>
    <div><ToggleButton pressed={reference} onToggle={setReference} aria-controls="note-reference">{t.toggle}</ToggleButton></div>
    <div id="note-reference" hidden={!reference}><QuoteBlock source={t.source} href="https://www.w3.org/TR/WCAG22/#keyboard"><p>{t.quote}</p></QuoteBlock></div></div></Panel>
  </div></main></Theme>;
}
const meta={title:'Field UI/Review',component:Review} satisfies Meta<typeof Review>;
export default meta;
export const English:StoryObj<typeof meta>={};
export const Arabic:StoryObj<typeof meta>={args:{arabic:true}};
