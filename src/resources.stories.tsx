import {useMemo,useState} from 'react';
import type {Meta,StoryObj} from '@storybook/react-vite';
import {Theme, Panel} from './components';
import {SearchField,ResultCount,ResourceGrid,ResourceCard,MetadataList,EmptyState} from './patterns';
import styles from './gallery.module.scss';
function Resources({arabic=false}:{arabic?:boolean}){
  const lang=arabic?'ar':'en';
  const t=arabic?{title:'مكتبة الأدلة',lookup:'ابحث في الأدلة',list:'الأدلة المتاحة',meta:'بيانات الدليل',time:'وقت القراءة',empty:'لا توجد نتائج',tryAgain:'جرّب كلمة أخرى.',result:(n:string)=>`عدد النتائج: ${n}`,unit:'دقائق',notes:['استورد ورقة نسق المكتبة مرة واحدة ثم ضع المكوّنات داخل عنصر النسق.','جرّب مفتاح Tab للانتقال بين الروابط وEnter لفتح القسم المقصود.','خصّص لون التركيز مع الحفاظ على تباينه في النسقين الفاتح والداكن.'],cards:[['البداية مع المكتبة','إضافة المكوّنات إلى تطبيقك.','4'],['الوصول بلوحة المفاتيح','ترتيب التركيز على عناصر الصفحة.','6'],['تخصيص الألوان','استخدام متغيرات الألوان في القوالب.','5']]}:{title:'Guide library',lookup:'Search guides',list:'Available guides',meta:'Guide details',time:'Reading time',empty:'No results',tryAgain:'Try a different word.',result:(n:string)=>`${n} ${n==='1'?'result':'results'}`,unit:'min',notes:['Import the library stylesheet once, then put components inside the theme wrapper.','Use Tab to move between links and Enter to open the matching section.','When you change the focus color, check its contrast in light and dark themes.'],cards:[['Start with the library','Add components to your app.','4'],['Keyboard access','Set the order for focus in the page.','6'],['Customize colors','Use color variables in themes.','5']]};
  const [query,setQuery]=useState('');const formatter=useMemo(()=>new Intl.NumberFormat(arabic?'ar-SY':'en'),[arabic]);
  const indexed=t.cards.map(([title,description,time],i)=>({id:`guide-${i+1}`,title,description,time,note:t.notes[i]}));
  const needle=query.normalize('NFKC').trim().toLocaleLowerCase(lang);
  const rows=indexed.filter(({title,description})=>`${title} ${description}`.normalize('NFKC').toLocaleLowerCase(lang).includes(needle));
  return <Theme mode={arabic?'dark':'light'} lang={lang} dir={arabic?'rtl':'ltr'}><main className={styles.container}><h1>{t.title}</h1><div className={styles.stack}>
    <SearchField label={t.lookup} value={query} onChange={e=>setQuery(e.currentTarget.value)}/>
    <ResultCount>{t.result(formatter.format(rows.length))}</ResultCount>
    {rows.length?<ResourceGrid label={t.list}>{rows.map(({id,title,description,time})=><ResourceCard key={id} title={title} description={description} headingLevel={2} href={`#${id}`} detail={<MetadataList label={t.meta} items={[{id:'time',name:t.time,value:`${formatter.format(Number(time))} ${t.unit}`}]}/>}/>)}</ResourceGrid>:<EmptyState title={t.empty}>{t.tryAgain}</EmptyState>}
    {rows.map(({id,title,note})=><div key={id} id={id} tabIndex={-1}><Panel title={title}><p>{note}</p></Panel></div>)}
  </div></main></Theme>;
}
const meta={title:'Field UI/Resources',component:Resources} satisfies Meta<typeof Resources>;
export default meta;
export const English:StoryObj<typeof meta>={};
export const Arabic:StoryObj<typeof meta>={args:{arabic:true}};
