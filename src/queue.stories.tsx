import {useState} from 'react';
import type {Meta,StoryObj} from '@storybook/react-vite';
import {Theme,Button} from './components';
import {SortHeader,SelectionCheckbox,SelectionActions,ScrollRegion,DateField,VisuallyHidden} from './patterns';
import styles from './gallery.module.scss';

const rows=[{id:'tokens',date:'2026-12-11'},{id:'menu',date:'2026-12-10'},{id:'form',date:'2026-12-12'}] as const;
function Queue({arabic=false}:{arabic?:boolean}){
  const [sort,setSort]=useState<'ascending'|'descending'>('ascending'),[since,setSince]=useState(''),[selected,setSelected]=useState<Set<string>>(()=>new Set());
  const t=arabic?{title:'قائمة المراجعة',date:'التاريخ',item:'العنصر',since:'من تاريخ',selection:'التحديد',choose:'حدّد',all:'حدّد العناصر المعروضة',clear:'ألغِ التحديد',actions:'إجراءات التحديد',summary:'العناصر المحددة',region:'جدول المراجعة',empty:'لا توجد عناصر ضمن هذا النطاق.',tokens:'متغيرات الألوان',menu:'قائمة التنقل',form:'نموذج الملف'}:{title:'Review queue',date:'Date',item:'Item',since:'From date',selection:'Selection',choose:'Select',all:'Select visible items',clear:'Clear selection',actions:'Selection actions',summary:'Selected items',region:'Review table',empty:'No items in this range.',tokens:'Color tokens',menu:'Navigation menu',form:'Profile form'};
  const shown=rows.filter(r=>!since||r.date>=since).sort((a,b)=>sort==='ascending'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
  const chosen=shown.filter(r=>selected.has(r.id)).length;
  const count=new Intl.NumberFormat(arabic?'ar-SY':'en').format(chosen);
  function change(ids:readonly string[],checked:boolean){setSelected(previous=>{const next=new Set(previous);ids.forEach(id=>{if(checked)next.add(id);else next.delete(id);});return next;});}
  return <Theme mode={arabic?'dark':'light'} dir={arabic?'rtl':'ltr'} lang={arabic?'ar':'en'}><main className={styles.container}><h1>{t.title}</h1><div className={styles.stack}>
    <DateField label={t.since} value={since} onChange={e=>{setSince(e.currentTarget.value);setSelected(new Set());}}/>
    <SelectionActions label={t.actions} summary={`${t.summary}: ${count}`}><Button variant="secondary" disabled={chosen===0} onClick={()=>setSelected(new Set())}>{t.clear}</Button></SelectionActions>
    <ScrollRegion label={t.region}><table className="fu-table"><caption>{t.title}</caption><thead><tr><th scope="col"><VisuallyHidden>{t.selection}</VisuallyHidden><SelectionCheckbox label={t.all} disabled={!shown.length} state={chosen===0?'none':chosen===shown.length?'all':'some'} onChange={v=>change(shown.map(r=>r.id),v)}/></th><th scope="col">{t.item}</th><SortHeader label={t.date} direction={sort} onToggle={()=>setSort(s=>s==='ascending'?'descending':'ascending')}/></tr></thead><tbody>
    {shown.length?shown.map(({id,date})=><tr key={id}><td><SelectionCheckbox label={`${t.choose} ${t[id]}`} state={selected.has(id)?'all':'none'} onChange={v=>change([id],v)}/></td><th scope="row">{t[id]}</th><td><time dateTime={date}><bdi>{date}</bdi></time></td></tr>):<tr><td colSpan={3}>{t.empty}</td></tr>}
    </tbody></table></ScrollRegion>
  </div></main></Theme>;
}
const meta={title:'Field UI/Queue',component:Queue} satisfies Meta<typeof Queue>;
export default meta;
export const English:StoryObj<typeof meta>={};
export const Arabic:StoryObj<typeof meta>={args:{arabic:true}};
