import {useEffect,useId,useRef,useState,type ReactNode,type ComponentPropsWithoutRef} from 'react';
import {Button} from './components.js';
export function Breadcrumbs({label,items}:{label:string;items:readonly {text:string;href?:string}[]}){return <nav aria-label={label}><ol className="fu-crumbs">{items.map(({text,href},i)=><li key={i}>{href&&i<items.length-1?<a href={href}>{text}</a>:<span aria-current={i===items.length-1?'page':undefined}>{text}</span>}</li>)}</ol></nav>}
export function DataTable({caption,columns,rows}:{caption:string;columns:readonly string[];rows:readonly (readonly ReactNode[])[]}){return <div className="fu-table-scroll" role="region" aria-label={caption} tabIndex={0}><table className="fu-table"><caption>{caption}</caption><thead><tr>{columns.map((x,i)=><th key={i} scope="col">{x}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{columns.map((_,j)=><td key={j}>{row[j]}</td>)}</tr>)}</tbody></table></div>}
export function EmptyState({title,children,action}:{title:string;children?:ReactNode;action?:ReactNode}){return <div className="fu-empty"><h3>{title}</h3>{children&&<p>{children}</p>}{action}</div>}
export function Avatar({name,initials}:{name:string;initials:string}){return <span role="img" aria-label={name} className="fu-avatar">{initials}</span>}
export function Divider({label}:{label?:string}){return <hr aria-label={label} className="fu-divider"/>}
export function Tag({children,onRemove,removeLabel}:{children:ReactNode;onRemove?:()=>void;removeLabel?:string}){return <span className="fu-tag">{children}{onRemove&&removeLabel&&<button type="button" aria-label={removeLabel} onClick={onRemove}>×</button>}</span>}
export function TextArea({label,help,...props}:{label:string;help?:string}&ComponentPropsWithoutRef<'textarea'>){const id=useId();const stable=props.id??id;const description=[help?`${stable}-help`:undefined,props['aria-describedby']].filter(Boolean).join(' ')||undefined;return <div className="fu-field"><label htmlFor={stable}>{label}</label><textarea {...props} id={stable} aria-describedby={description}/>{help&&<small id={`${stable}-help`}>{help}</small>}</div>}
export function Dialog({open,title,closeLabel,onClose,children}:{open:boolean;title:string;closeLabel:string;onClose:()=>void;children:ReactNode}){const id=useId();const ref=useRef<HTMLDialogElement>(null);const controlledCloses=useRef(0);useEffect(()=>{const e=ref.current;if(!e)return;if(open&&!e.open)e.showModal();if(!open&&e.open){controlledCloses.current++;e.close();}},[open]);return <dialog ref={ref} className="fu-dialog" aria-labelledby={id} onClose={()=>{if(controlledCloses.current>0){controlledCloses.current--;return;}onClose();}} onCancel={e=>{e.preventDefault();onClose()}}><div className="fu-dialog-head"><h2 id={id}>{title}</h2><Button variant="secondary" onClick={onClose}>{closeLabel}</Button></div>{children}</dialog>}

export function ToggleSwitch({label,checked,onChange,disabled}:{label:string;checked:boolean;onChange:(checked:boolean)=>void;disabled?:boolean}){return <label className="fu-check"><input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e=>onChange(e.currentTarget.checked)}/>{label}</label>}
export function RangeField({label,min,max,value,format,onChange}:{label:string;min:number;max:number;value:number;format?:(value:number)=>string;onChange:(value:number)=>void}){
  const id=useId();
  const lower=Number.isFinite(min)?min:0;
  const upper=Math.max(lower,Number.isFinite(max)?max:Math.max(100,lower));
  const fallback=lower/2+upper/2;
  const actual=Math.min(upper,Math.max(lower,Number.isFinite(value)?value:fallback));
  // Keep native whole-unit keyboard steps for whole values; allow configured fractional values as supplied.
  const step=[lower,upper,actual].every(Number.isInteger)?1:'any';
  const text=format?.(actual);
  return <div className="fu-field"><label htmlFor={id}>{label}</label><input id={id} type="range" min={lower} max={upper} step={step} value={actual} aria-valuetext={text} onChange={e=>onChange(e.currentTarget.valueAsNumber)}/><output aria-hidden="true">{text??actual}</output></div>;
}
export function MeterField({label,min=0,max=100,value}:{label:string;min?:number;max?:number;value:number}){
  const id=useId(), lower=Number.isFinite(min)?min:0, upper=Math.max(lower,Number.isFinite(max)?max:100);
  const actual=Number.isNaN(value)?lower:Math.min(upper,Math.max(lower,value));
  return <div className="fu-field"><label htmlFor={id}>{label}</label><meter id={id} min={lower} max={upper} value={actual}/></div>;
}
export function Pagination({label,previous,next,current,total,onChange}:{label:string;previous:string;next:string;current:number;total:number;onChange:(page:number)=>void}){
  const pages=Number.isSafeInteger(total)&&total>0?total:0;
  const page=pages===0?0:Math.min(pages,Math.max(1,Number.isFinite(current)?Math.trunc(current):1));
  return <nav aria-label={label} className="fu-pagination"><Button variant="secondary" disabled={page<=1} onClick={()=>onChange(page-1)}>{previous}</Button><bdi aria-current={pages>0?'page':undefined}>{page} / {pages}</bdi><Button variant="secondary" disabled={page>=pages} onClick={()=>onChange(page+1)}>{next}</Button></nav>
}
export function SkipLink({target,children}:{target:string;children:ReactNode}){return <a className="fu-skip" href={`#${encodeURIComponent(target)}`}>{children}</a>}
export function DefinitionList({items}:{items:readonly {id:string;term:ReactNode;definition:ReactNode}[]}){return <dl className="fu-definitions">{items.map(x=><div key={x.id}><dt>{x.term}</dt><dd>{x.definition}</dd></div>)}</dl>}
export function VisuallyHidden({children}:{children:ReactNode}){return <span className="fu-visually-hidden">{children}</span>}
export function LinkButton({children,...props}:ComponentPropsWithoutRef<'a'>){return <a {...props} className={`fu-button fu-link-button ${props.className??''}`.trim()}>{children}</a>}

export function ButtonGroup({label,children}:{label:string;children:ReactNode}){return <div role="group" aria-label={label} className="fu-button-group">{children}</div>}
export function StatCard({label,value,detail}:{label:string;value:ReactNode;detail?:ReactNode}){return <dl className="fu-stat"><dt>{label}</dt><dd><bdi>{value}</bdi></dd>{detail!=null&&<dd>{detail}</dd>}</dl>}
export function Timeline({label,items}:{label:string;items:readonly {id:string;title:string;dateTime:string;dateLabel:string;detail?:ReactNode}[]}){return <ol aria-label={label} className="fu-timeline">{items.map(x=><li key={x.id}><strong>{x.title}</strong> <time dateTime={x.dateTime}>{x.dateLabel}</time>{x.detail!=null&&<div>{x.detail}</div>}</li>)}</ol>}
export function StatusMessage({children,urgent=false}:{children:ReactNode;urgent?:boolean}){return <div role={urgent?'alert':'status'} aria-atomic="true" className="fu-status-message">{children}</div>}

type AccordionItem={id:string;title:string;content:ReactNode};
type AccordionHeading=2|3|4|5|6;
function AccordionSection({item,headingLevel,shown,onChange}:{item:AccordionItem;headingLevel:AccordionHeading;shown:boolean;onChange:(id:string|null)=>void}){
  const base=useId(),button=`${base}-button`,panel=`${base}-panel`;
  const Heading=`h${headingLevel}` as const;
  return <div><Heading><button id={button} aria-expanded={shown} aria-controls={panel} type="button" onClick={()=>onChange(shown?null:item.id)}>{item.title}</button></Heading><div id={panel} role="region" aria-labelledby={button} hidden={!shown}>{item.content}</div></div>;
}
export function Accordion({headingLevel=3,items,open,onChange}:{headingLevel?:AccordionHeading;items:readonly AccordionItem[];open:string|null;onChange:(id:string|null)=>void}){
  return <div className="fu-accordion">{items.map(item=><AccordionSection key={item.id} item={item} headingLevel={headingLevel} shown={open===item.id} onChange={onChange}/>)}</div>;
}
export function Banner({title,children,actions}:{title:string;children:ReactNode;actions?:ReactNode}){const id=useId();return <section className="fu-banner" aria-labelledby={id}><h2 id={id}>{title}</h2><div>{children}</div>{actions&&<div className="fu-button-group">{actions}</div>}</section>}
export function Figure({children,caption}:{children:ReactNode;caption:ReactNode}){return <figure className="fu-figure">{children}<figcaption>{caption}</figcaption></figure>}

export function TextList({label,items}:{label:string;items:readonly {id:string;text:ReactNode}[]}){return <ul aria-label={label} className="fu-text-list">{items.map(x=><li key={x.id}>{x.text}</li>)}</ul>}
export function KeyHints({label,keys}:{label:string;keys:readonly string[]}){return <span className="fu-key-hints" aria-label={label} role="group" dir="ltr">{keys.map((k,i)=><kbd key={i}>{k}</kbd>)}</span>}
export function FileField({label,help,...props}:{label:string;help?:string}&Omit<ComponentPropsWithoutRef<'input'>,'type'|'value'|'defaultValue'>){const id=useId();const actual=props.id??id;const description=[help?`${actual}-help`:undefined,props['aria-describedby']].filter(Boolean).join(' ')||undefined;return <div className="fu-field"><label htmlFor={actual}>{label}</label><input {...props} type="file" id={actual} aria-describedby={description}/>{help&&<small id={`${actual}-help`}>{help}</small>}</div>}
export function DescriptionBlock({title,children}:{title:string;children:ReactNode}){const id=useId();return <section aria-labelledby={id} className="fu-description-block"><h3 id={id}>{title}</h3><div>{children}</div></section>}

export function PasswordField({label,showLabel,hideLabel,...props}:{label:string;showLabel:string;hideLabel:string}&Omit<ComponentPropsWithoutRef<'input'>,'type'>){const id=useId();const [visible,setVisible]=useState(false);const actual=props.id??id;return <div className="fu-field"><label htmlFor={actual}>{label}</label><input {...props} id={actual} type={visible?'text':'password'}/><button type="button" className="fu-button" aria-controls={actual} onClick={()=>setVisible(x=>!x)}>{visible?hideLabel:showLabel}</button></div>}
export function FieldSet({legend,children,...props}:{legend:string}&ComponentPropsWithoutRef<'fieldset'>){return <fieldset {...props} className={`fu-fieldset ${props.className??''}`.trim()}><legend>{legend}</legend>{children}</fieldset>}
export function LoadingIndicator({label}:{label:string}){return <span className="fu-loading" role="status"><i aria-hidden="true"/>{label}</span>}
export function CalloutLink({title,description,href}:{title:string;description:string;href:string}){const id=useId();return <div className="fu-callout-link"><a href={href} aria-describedby={id}>{title}</a><p id={id}>{description}</p></div>}

export function ErrorSummary({id,title,items}:{id?:string;title:string;items:readonly {target:string;message:string}[]}){
  const heading=useId();
  if(items.length===0)return null;
  return <section id={id} className="fu-error-summary" aria-labelledby={heading} tabIndex={-1}>
    <h2 id={heading}>{title}</h2>
    <ul>{items.map(({target,message})=><li key={target}><a href={`#${encodeURIComponent(target)}`} onClick={e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const field=e.currentTarget.ownerDocument.getElementById(target);
      if(field){field.focus();if(e.currentTarget.ownerDocument.activeElement===field)e.preventDefault();}
    }}>{message}</a></li>)}</ul>
  </section>;
}
export function InlineError({id,children}:{id:string;children:ReactNode}){
  return <p id={id} className="fu-inline-error">{children}</p>;
}
export function StepIndicator({label,steps,current}:{label:string;steps:readonly {id:string;name:string;status?:string}[];current:string}){
  return <ol aria-label={label} className="fu-steps">{steps.map(({id,name,status},i)=><li key={id} aria-current={id===current?'step':undefined}>
    <span className="fu-step-number" aria-hidden="true"><bdi>{i+1}</bdi></span><span>{name}{status&&<small>{status}</small>}</span>
  </li>)}</ol>;
}
export function FormActions({children,...props}:ComponentPropsWithoutRef<'div'>){
  return <div {...props} className={`fu-form-actions ${props.className??''}`.trim()}>{children}</div>;
}

export function SearchField({label,...props}:{label:string}&Omit<ComponentPropsWithoutRef<'input'>,'type'>){
  const uid=useId(),id=props.id??uid;
  return <div className="fu-field"><label htmlFor={id}>{label}</label><input {...props} type="search" id={id}/></div>;
}
export function ResultCount({children}:{children:ReactNode}){
  return <p className="fu-result-count" role="status" aria-atomic="true">{children}</p>;
}
export function ResourceGrid({label,children}:{label:string;children:ReactNode}){
  return <ul aria-label={label} className="fu-resource-grid">{children}</ul>;
}
export function ResourceCard({title,description,href,detail,headingLevel=3}:{title:string;description:string;href:string;detail?:ReactNode;headingLevel?:2|3|4|5|6}){
  const summary=useId(),Heading=`h${headingLevel}` as const;
  return <li className="fu-resource-card"><Heading><a href={href} aria-describedby={summary}>{title}</a></Heading><p id={summary}>{description}</p>{detail&&<div>{detail}</div>}</li>;
}
export function MetadataList({label,items}:{label:string;items:readonly {id:string;name:string;value:string}[]}){
  return <dl aria-label={label} className="fu-resource-metadata">{items.map(({id,name,value})=><div key={id}><dt>{name}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>;
}

export function SortHeader({label,direction,onToggle}:{label:string;direction?:'ascending'|'descending';onToggle:()=>void}){
  return <th scope="col" aria-sort={direction} className="fu-sort-header"><button type="button" onClick={onToggle}>{label}<span aria-hidden="true">{direction==='ascending'?'↑':direction==='descending'?'↓':'↕'}</span></button></th>;
}
export function SelectionCheckbox({label,state,onChange,disabled}:{label:string;state:'none'|'some'|'all';onChange:(checked:boolean)=>void;disabled?:boolean}){
  const ref=useRef<HTMLInputElement>(null);
  useEffect(()=>{if(ref.current)ref.current.indeterminate=state==='some';},[state]);
  return <input ref={ref} className="fu-selection-checkbox" type="checkbox" aria-label={label} checked={state==='all'} disabled={disabled} onChange={e=>{
    const target=e.currentTarget,checked=target.checked;
    // Native activation clears indeterminate before dispatching change.
    target.indeterminate=state==='some';
    onChange(checked);
  }}/>;
}
export function SelectionActions({label,summary,children}:{label:string;summary:string;children:ReactNode}){
  return <div className="fu-selection-actions" role="group" aria-label={label}><p role="status" aria-atomic="true">{summary}</p><div className="fu-button-group">{children}</div></div>;
}
export function ScrollRegion({label,children}:{label:string;children:ReactNode}){
  return <div className="fu-scroll-region" tabIndex={0} role="region" aria-label={label}>{children}</div>;
}
export function DateField({label,...props}:{label:string}&Omit<ComponentPropsWithoutRef<'input'>,'type'>){
  const uid=useId(),id=props.id??uid;
  return <div className="fu-field"><label htmlFor={id}>{label}</label><input {...props} id={id} type="date"/></div>;
}

export function CountedTextArea({label,maxLength,formatCount,value,onChange,...props}:{label:string;maxLength:number;formatCount:(count:number,limit:number)=>string;value:string;onChange:(value:string)=>void}&Omit<ComponentPropsWithoutRef<'textarea'>,'maxLength'|'value'|'defaultValue'|'onChange'>){
  const generated=useId(),id=props.id??generated;
  const desc=[`${id}-count`,props['aria-describedby']].filter(Boolean).join(' ');
  return <div className="fu-field"><label htmlFor={id}>{label}</label><textarea {...props} id={id} aria-describedby={desc} maxLength={maxLength} value={value} onChange={e=>onChange(e.currentTarget.value)}/><small id={`${id}-count`}>{formatCount(value.length,maxLength)}</small></div>;
}
export function ToggleButton({pressed,children,onToggle,...props}:{pressed:boolean;onToggle:(pressed:boolean)=>void}&Omit<ComponentPropsWithoutRef<'button'>,'type'|'aria-pressed'|'onClick'>){
  return <button {...props} type="button" aria-pressed={pressed} className={`fu-button fu-toggle-button ${props.className??''}`.trim()} onClick={()=>onToggle(!pressed)}>{children}</button>;
}
export function ChipList({label,items}:{label:string;items:readonly {id:string;text:string}[]}){
  return <ul className="fu-chip-list" aria-label={label}>{items.map(({id,text})=><li key={id}><BadgeChip>{text}</BadgeChip></li>)}</ul>;
}
function BadgeChip({children}:{children:ReactNode}){return <span className="fu-badge">{children}</span>;}
export function QuoteBlock({children,source,href}:{children:ReactNode;source:string;href?:string}){
  return <figure className="fu-quote"><blockquote cite={href}>{children}</blockquote><figcaption>{href?<a href={href}>{source}</a>:source}</figcaption></figure>;
}
