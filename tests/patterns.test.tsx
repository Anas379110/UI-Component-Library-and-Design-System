import {render,screen,within,fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Breadcrumbs,DataTable,EmptyState,Avatar,Divider,Tag,TextArea,Dialog,ToggleSwitch,RangeField,MeterField,Pagination,SkipLink,DefinitionList,VisuallyHidden,LinkButton,ButtonGroup,StatCard,Timeline,StatusMessage,Accordion,Banner,Figure,TextList,KeyHints,FileField,DescriptionBlock,PasswordField,FieldSet,LoadingIndicator,CalloutLink,ErrorSummary,InlineError,StepIndicator,FormActions,SearchField,ResultCount,ResourceGrid,ResourceCard,MetadataList,SortHeader,SelectionCheckbox,SelectionActions,ScrollRegion,DateField,CountedTextArea,ToggleButton,ChipList,QuoteBlock} from '../src/patterns';
test('breadcrumbs link to ancestors and identify the current page',()=>{render(<Breadcrumbs label="Trail" items={[{text:'Home',href:'/'},{text:'Library',href:'/lib'}]}/>);const n=screen.getByRole('navigation',{name:'Trail'});expect(within(n).getByRole('link',{name:'Home'})).toHaveAttribute('href','/');expect(within(n).getByText('Library')).toHaveAttribute('aria-current','page');});
test('table exposes headers, caption and data in a keyboard-scrollable region',()=>{render(<DataTable caption="Tokens" columns={['Name','Value']} rows={[["Color","Green"],["Size"]]}/>);expect(screen.getByRole('region',{name:'Tokens'})).toHaveAttribute('tabindex','0');const t=screen.getByRole('table',{name:'Tokens'});expect(within(t).getAllByRole('columnheader')).toHaveLength(2);expect(within(t).getByRole('cell',{name:'Green'})).toBeVisible();expect(within(t).getAllByRole('cell')).toHaveLength(4);});
test('empty state, labeled avatars and divider and actionless tags',()=>{render(<><EmptyState title="None"/><EmptyState title="Other" action={<button>Filter</button>}>Choose filters</EmptyState><Avatar name="Lina" initials="LN"/><Divider label="Break"/><Tag>Readonly</Tag><Tag onRemove={jest.fn()}>Unnamed</Tag></>);expect(screen.getByRole('heading',{name:'None'})).toBeVisible();expect(screen.getByRole('button',{name:'Filter'})).toBeVisible();expect(screen.getByRole('img',{name:'Lina'})).toHaveTextContent('LN');expect(screen.getByRole('separator',{name:'Break'})).toBeVisible();expect(screen.queryByText('×')).not.toBeInTheDocument();});
test('labeled tag removal and textarea descriptions',async()=>{const action=jest.fn();render(<><Tag onRemove={action} removeLabel="Remove green">Green</Tag><TextArea label="Notes"/><TextArea label="Details" id="details" help="Write a sentence" aria-describedby="extra"/><span id="extra">Extra help</span></>);await userEvent.click(screen.getByRole('button',{name:'Remove green'}));expect(action).toHaveBeenCalledTimes(1);expect(screen.getByLabelText('Details')).toHaveAccessibleDescription('Write a sentence Extra help');expect(screen.getByLabelText('Notes')).not.toHaveAttribute('aria-describedby');});
test('native dialog opens, reports close requests and follows controlled state',async()=>{const proto=HTMLDialogElement.prototype;const saved=[proto.showModal,proto.close];proto.showModal=function(){this.setAttribute('open','')};proto.close=function(){this.removeAttribute('open')};try{const cb=jest.fn();const {rerender}=render(<Dialog open title="Settings" closeLabel="Close" onClose={cb}>Panel</Dialog>);const dialog=screen.getByRole('dialog',{name:'Settings'});await userEvent.click(within(dialog).getByText('Close'));fireEvent(dialog,new Event('cancel',{cancelable:true,bubbles:true}));expect(cb).toHaveBeenCalledTimes(2);rerender(<Dialog open={false} title="Settings" closeLabel="Close" onClose={cb}>Panel</Dialog>);expect(dialog).not.toHaveAttribute('open');}finally{[proto.showModal,proto.close]=saved;}});

test('controlled switch and range emit values, meter stays bounded',async()=>{const toggle=jest.fn();const move=jest.fn();render(<><ToggleSwitch label="Wi-Fi" checked={false} onChange={toggle}/><RangeField label="Volume" min={0} max={10} value={5} format={x=>`${x} units`} onChange={move}/><RangeField label="Miles" min={0} max={10} value={4} onChange={move}/><MeterField label="Battery" value={106}/></>);await userEvent.click(screen.getByRole('switch'));expect(toggle).toHaveBeenCalledWith(true);const slider=screen.getByRole('slider',{name:'Volume'});expect(slider).toHaveAttribute('aria-valuetext','5 units');fireEvent.change(slider,{target:{value:'7'}});expect(move).toHaveBeenCalledWith(7);expect(screen.getByLabelText('Battery')).toHaveAttribute('value','100');});
test('pagination respects endpoints and emits page numbers',async()=>{const page=jest.fn();const view=(current:number)=><Pagination label="Pages" previous="Previous" next="Next" current={current} total={2} onChange={page}/>;const {rerender}=render(view(1));expect(screen.getByText('Previous')).toBeDisabled();await userEvent.click(screen.getByText('Next'));expect(page).toHaveBeenCalledWith(2);rerender(view(2));expect(screen.getByText('Next')).toBeDisabled();await userEvent.click(screen.getByText('Previous'));expect(page).toHaveBeenCalledWith(1);});
test('navigation and supporting text expose correct semantics',()=>{render(<><SkipLink target="content">Skip to content</SkipLink><DefinitionList items={[{id:'x',term:'Type',definition:'Text'}]}/><LinkButton href="#content"><VisuallyHidden>Jump to content</VisuallyHidden></LinkButton></>);expect(screen.getByRole('link',{name:'Skip to content'})).toHaveAttribute('href','#content');expect(screen.getByRole('link',{name:'Jump to content'})).toHaveAttribute('href','#content');expect(screen.getByText('Type').tagName).toBe('DT');expect(screen.getByText('Text').tagName).toBe('DD');});
test('groups controls without intercepting focus or activation',async()=>{const act=jest.fn();render(<ButtonGroup label="جدولة"><button onClick={act}>حفظ</button><button>إلغاء</button></ButtonGroup>);const g=screen.getByRole('group',{name:'جدولة'});await userEvent.tab();expect(within(g).getByRole('button',{name:'حفظ'})).toHaveFocus();await userEvent.keyboard('{Enter}');expect(act).toHaveBeenCalledTimes(1);});
test('stats and dated milestones preserve data structure',()=>{render(<><StatCard label="Orders" value="32" detail="Today"/><Timeline label="Milestones" items={[{id:'ready',title:'Ready',dateTime:'2026-12-12',dateLabel:'Dec 12',detail:'Release notes'},{id:'next',title:'Next',dateTime:'2026-12-13',dateLabel:'Dec 13'}]}/></>);expect(screen.getByText('Orders').tagName).toBe('DT');expect(screen.getByText('32').tagName).toBe('BDI');expect(screen.getByText('Today').tagName).toBe('DD');const list=screen.getByRole('list',{name:'Milestones'});expect(within(list).getAllByRole('listitem')).toHaveLength(2);expect(within(list).getByText('Dec 12')).toHaveAttribute('datetime','2026-12-12');});
test('messages use a polite live region unless urgent',()=>{const {rerender}=render(<StatusMessage>Saved</StatusMessage>);expect(screen.getByRole('status')).toHaveTextContent('Saved');rerender(<StatusMessage urgent>Action needed</StatusMessage>);expect(screen.queryByRole('status')).not.toBeInTheDocument();expect(screen.getByRole('alert')).toHaveAttribute('aria-atomic','true');});
test('accordion buttons link to panels and toggle with native keyboard controls',async()=>{const cb=jest.fn();const items=[{id:'x',title:'Shipping',content:'Shipping details'},{id:'y',title:'Returns',content:'Return details'}];const {rerender}=render(<Accordion items={items} open={null} onChange={cb}/>);const button=screen.getByRole('button',{name:'Shipping'});expect(button).toHaveAttribute('aria-expanded','false');expect(screen.queryByRole('region',{name:'Shipping'})).toBeNull();button.focus();await userEvent.keyboard('{Enter}');expect(cb).toHaveBeenLastCalledWith('x');rerender(<Accordion headingLevel={2} items={items} open="x" onChange={cb}/>);const region=screen.getByRole('region',{name:'Shipping'});const expanded=screen.getByRole('button',{name:'Shipping'});expect(expanded).toHaveAttribute('aria-controls',region.id);expect(expanded).toHaveAttribute('aria-expanded','true');expanded.focus();await userEvent.keyboard(' ');expect(cb).toHaveBeenLastCalledWith(null);});
test('banner names a visible region and figure has a native caption',()=>{render(<><Banner title="Notice" actions={<button>Review</button>}>Planned update</Banner><Figure caption="Monthly totals"><span>Totals chart</span></Figure></>);expect(within(screen.getByRole('region',{name:'Notice'})).getByRole('button',{name:'Review'})).toBeVisible();expect(screen.getByText('Monthly totals').tagName).toBe('FIGCAPTION');});
test('file field reports native selection without uploads and exposes merged help',async()=>{const fn=jest.fn();render(<><FileField label="Attachment" help="PDF only" aria-describedby="size" onChange={fn} accept=".pdf"/><span id="size">Up to 2 MB</span></>);const input=screen.getByLabelText('Attachment') as HTMLInputElement;expect(input).toHaveAccessibleDescription('PDF only Up to 2 MB');const file=new File(['fixture'],'notes.pdf',{type:'application/pdf'});await userEvent.upload(input,file);expect(input.files?.[0]).toBe(file);expect(fn).toHaveBeenCalledTimes(1);});
test('description block, list and key hints expose names and native semantics',()=>{render(<DescriptionBlock title="Help"><TextList label="Steps" items={[{id:'a',text:'Choose a file'}]}/><KeyHints label="Save shortcut" keys={['Ctrl','S']}/></DescriptionBlock>);expect(within(screen.getByRole('region',{name:'Help'})).getByRole('list',{name:'Steps'})).toHaveTextContent('Choose a file');const keys=screen.getByRole('group',{name:'Save shortcut'});expect(keys).toHaveAttribute('dir','ltr');expect(within(keys).getByText('Ctrl').tagName).toBe('KBD');});
test('password is masked by default and toggles without submitting the form',async()=>{const submit=jest.fn(e=>e.preventDefault());render(<form onSubmit={submit}><PasswordField label="Password" showLabel="Show password" hideLabel="Hide password" defaultValue="local-fixture"/></form>);const input=screen.getByLabelText('Password',{exact:true});expect(input).toHaveAttribute('type','password');await userEvent.click(screen.getByRole('button',{name:'Show password'}));expect(input).toHaveAttribute('type','text');await userEvent.click(screen.getByRole('button',{name:'Hide password'}));expect(input).toHaveAttribute('type','password');expect(submit).not.toHaveBeenCalled();});
test('fieldset, loading state and callout expose meaningful names and descriptions',()=>{render(<><FieldSet legend="Settings" disabled><input aria-label="Name"/></FieldSet><LoadingIndicator label="Loading settings"/><CalloutLink title="Read guide" description="Keyboard details" href="#guide"/></>);expect(within(screen.getByRole('group',{name:'Settings'})).getByRole('textbox')).toBeDisabled();expect(screen.getByRole('status')).toHaveTextContent('Loading settings');expect(screen.getByRole('link',{name:'Read guide'})).toHaveAccessibleDescription('Keyboard details');});

test('error summary hides when empty and links to the invalid field without form submission',async()=>{
  const submit=jest.fn(e=>e.preventDefault());
  const {rerender}=render(<ErrorSummary title="Check the form" items={[]}/>);
  expect(screen.queryByRole('region')).not.toBeInTheDocument();
  rerender(<form onSubmit={submit}>
    <ErrorSummary title="Check the form" items={[{target:'input:email',message:'Enter an email'}]}/>
    <input aria-label="Email" id="input:email" aria-invalid="true" aria-describedby="email-error"/>
    <InlineError id="email-error">Enter an email</InlineError>
    <FormActions><button type="submit">Submit</button></FormActions>
  </form>);
  const link=within(screen.getByRole('region',{name:'Check the form'})).getByRole('link',{name:'Enter an email'});
  expect(link).toHaveAttribute('href','#input%3Aemail');
  link.focus();await userEvent.keyboard('{Enter}');
  const field=screen.getByRole('textbox',{name:'Email'});
  expect(field).toHaveFocus();expect(field).toHaveAccessibleDescription('Enter an email');
  expect(submit).not.toHaveBeenCalled();
});

test('step indicator exposes exactly one current step and action buttons keep their order',async()=>{
  const done=jest.fn();
  render(<><StepIndicator label="Profile steps" current="verify" steps={[{id:'contact',name:'Contact',status:'Complete'},{id:'verify',name:'Review'},{id:'finish',name:'Done'}]}/><FormActions className="fixture"><button onClick={done}>Save</button><button>Reset</button></FormActions></>);
  const steps=within(screen.getByRole('list',{name:'Profile steps'})).getAllByRole('listitem');
  expect(steps.filter(x=>x.getAttribute('aria-current')==='step')).toEqual([steps[1]]);
  expect(steps[0]).toHaveTextContent('Complete');
  await userEvent.tab();expect(screen.getByRole('button',{name:'Save'})).toHaveFocus();
  await userEvent.keyboard('{Enter}');expect(done).toHaveBeenCalledTimes(1);
  await userEvent.tab();expect(screen.getByRole('button',{name:'Reset'})).toHaveFocus();
});

test('search input is native and the result count persists as a polite live region',async()=>{
  const change=jest.fn();const {rerender}=render(<><SearchField label="Find guides" onChange={change}/><ResultCount>3 results</ResultCount></>);
  const search=screen.getByRole('searchbox',{name:'Find guides'});
  await userEvent.type(search,'a');expect(change).toHaveBeenCalledTimes(1);
  const region=screen.getByRole('status');
  rerender(<><SearchField label="Find guides" onChange={change}/><ResultCount>1 result</ResultCount></>);
  expect(screen.getByRole('status')).toBe(region);expect(region).toHaveTextContent('1 result');
});

test('resource cards expose a list, useful link descriptions, headings, and bidi metadata',()=>{
  render(<ResourceGrid label="Guides"><ResourceCard title="Color tokens" href="#color" description="How palettes work" headingLevel={2} detail={<MetadataList label="Guide information" items={[{id:'time',name:'Reading time',value:'4 min'}]}/>}/><ResourceCard title="Focus" href="#focus" description="Keyboard order"/></ResourceGrid>);
  const list=screen.getByRole('list',{name:'Guides'});expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  const heading=within(list).getByRole('heading',{name:'Color tokens',level:2});const link=within(heading).getByRole('link',{name:'Color tokens'});
  expect(link).toHaveAccessibleDescription('How palettes work');expect(link).toHaveAttribute('href','#color');
  expect(within(list).getByText('Reading time').tagName).toBe('DT');expect(within(list).getByText('4 min').tagName).toBe('BDI');
});

test('sortable heading and scrolling region retain native table structure and keyboard activation',async()=>{
  const sort=jest.fn();const {rerender}=render(<ScrollRegion label="Queue table"><table><thead><tr><SortHeader label="Date" onToggle={sort}/></tr></thead><tbody><tr><td>Today</td></tr></tbody></table></ScrollRegion>);
  const region=screen.getByRole('region',{name:'Queue table'});expect(region).toHaveAttribute('tabindex','0');
  expect(within(region).getByRole('columnheader',{name:'Date'})).not.toHaveAttribute('aria-sort');
  within(region).getByRole('button',{name:'Date'}).focus();await userEvent.keyboard('{Enter}');expect(sort).toHaveBeenCalledTimes(1);
  rerender(<ScrollRegion label="Queue table"><table><thead><tr><SortHeader label="Date" direction="descending" onToggle={sort}/></tr></thead></table></ScrollRegion>);
  expect(screen.getByRole('columnheader',{name:'Date'})).toHaveAttribute('aria-sort','descending');
});

test('native selection supports an indeterminate state and safely resets with a labeled date filter',async()=>{
  const toggle=jest.fn();const date=jest.fn();const reset=jest.fn();const view=(state:'none'|'some'|'all')=><><DateField id="since" label="From date" onChange={date}/><SelectionCheckbox label="Select all" state={state} onChange={toggle}/><SelectionActions label="Selected items" summary={state==='all'?'3 selected':'1 selected'}><button onClick={reset}>Clear selection</button></SelectionActions></>;
  const {rerender}=render(view('some'));const box=screen.getByRole('checkbox',{name:'Select all'});expect(box).toBePartiallyChecked();
  box.focus();await userEvent.keyboard(' ');expect(toggle).toHaveBeenCalledWith(true);rerender(view('all'));expect(box).toBeChecked();expect(box).not.toBePartiallyChecked();expect(screen.getByRole('status')).toHaveTextContent('3 selected');
  const input=screen.getByLabelText('From date');expect(input).toHaveAttribute('type','date');fireEvent.change(input,{target:{value:'2026-12-12'}});expect(date).toHaveBeenCalledTimes(1);
  await userEvent.click(within(screen.getByRole('group',{name:'Selected items'})).getByRole('button'));expect(reset).toHaveBeenCalledTimes(1);
});

test('counted text area preserves descriptions and measures length like native maxLength',async()=>{
  const cb=jest.fn();const view=(value:string)=><><span id="hint">Write a note</span><CountedTextArea label="Note" id="entry" aria-describedby="hint" value={value} maxLength={8} formatCount={(a,b)=>`${a}/${b}`} onChange={cb}/></>;
  const {rerender}=render(view('😀'));const input=screen.getByRole('textbox',{name:'Note'});expect(input).toHaveAccessibleDescription('2/8 Write a note');expect(input).toHaveAttribute('maxlength','8');
  rerender(view(''));await userEvent.type(input,'a');expect(cb).toHaveBeenLastCalledWith('a');
});

test('toggle has a stable name and cannot submit; topic chips and cited quotes preserve semantics',async()=>{
  const toggle=jest.fn(),submit=jest.fn(e=>e.preventDefault());
  const view=(pressed:boolean)=><form onSubmit={submit}><ToggleButton onToggle={toggle} pressed={pressed}>Pin note</ToggleButton></form>;
  const {rerender}=render(view(false));const button=screen.getByRole('button',{name:'Pin note',pressed:false});button.focus();await userEvent.keyboard(' ');expect(toggle).toHaveBeenCalledWith(true);expect(submit).not.toHaveBeenCalled();
  rerender(view(true));expect(screen.getByRole('button',{name:'Pin note',pressed:true})).toBe(button);
  render(<><ChipList label="Topics" items={[{id:'x',text:'Focus'}]}/><QuoteBlock source="Reference" href="#source">Quoted guidance</QuoteBlock><QuoteBlock source="Team">Notes</QuoteBlock></>);
  expect(within(screen.getByRole('list',{name:'Topics'})).getByRole('listitem')).toHaveTextContent('Focus');expect(screen.getByText('Quoted guidance')).toHaveAttribute('cite','#source');expect(screen.getByRole('link',{name:'Reference'})).toHaveAttribute('href','#source');expect(screen.getByText('Team').tagName).toBe('FIGCAPTION');
});

test('linkless breadcrumbs, file fields without help and generated field IDs have usable defaults',()=>{
  render(<><Breadcrumbs label="Trail" items={[{text:'Area'},{text:'Here'}]}/><FileField label="File"/><DateField label="Date"/><CountedTextArea label="Note" value="" formatCount={(n,max)=>`${n}/${max}`} maxLength={10} onChange={()=>{}}/></>);
  expect(screen.getByText('Area')).not.toHaveAttribute('aria-current');expect(screen.getByText('Here')).toHaveAttribute('aria-current','page');
  expect(screen.getByLabelText('File')).not.toHaveAttribute('aria-describedby');expect(screen.getByLabelText('Date')).toHaveAttribute('id');expect(screen.getByLabelText('Note')).toHaveAccessibleDescription('0/10');
});

test('summary respects modifier keys and leaves plain fragment behavior for nonfocusable and missing targets',()=>{
  render(<><ErrorSummary title="Errors" items={[{target:'field',message:'Field'},{target:'note',message:'Note'},{target:'missing',message:'Missing'}]}/><input id="field" aria-label="Email"/><p id="note">Help text</p></>);
  const link=screen.getByRole('link',{name:'Field'}),field=screen.getByRole('textbox',{name:'Email'});
  for(const key of ['metaKey','ctrlKey','shiftKey','altKey']){link.focus();expect(fireEvent.click(link,{[key]:true})).toBe(true);expect(link).toHaveFocus();}
  expect(fireEvent.click(screen.getByRole('link',{name:'Note'}))).toBe(true);
  expect(fireEvent.click(screen.getByRole('link',{name:'Missing'}))).toBe(true);
  expect(fireEvent.click(link)).toBe(false);expect(field).toHaveFocus();
});

test('ascending sort exposes a direction while keeping icon text out of the accessible name',()=>{
  render(<table><thead><tr><SortHeader label="Name" direction="ascending" onToggle={()=>{}}/></tr></thead></table>);
  expect(screen.getByRole('columnheader',{name:'Name'})).toHaveAttribute('aria-sort','ascending');expect(screen.getByRole('button',{name:'Name'})).toBeVisible();
});

test('pagination clamps changing totals and never emits an unavailable page', async()=>{
  const change=jest.fn();const view=(current:number,total:number)=><Pagination label="Results pages" previous="Previous" next="Next" current={current} total={total} onChange={change}/>;
  const {rerender}=render(view(5,2));
  expect(screen.getByText('2 / 2')).toBeVisible();
  expect(screen.getByRole('button',{name:'Next'})).toBeDisabled();
  await userEvent.click(screen.getByRole('button',{name:'Previous'}));
  expect(change).toHaveBeenLastCalledWith(1);
  rerender(view(0,3));await userEvent.click(screen.getByRole('button',{name:'Next'}));expect(change).toHaveBeenLastCalledWith(2);
  change.mockClear();
  for(const invalid of [0,-2,Number.NaN,Number.POSITIVE_INFINITY]){
    rerender(view(1,invalid));expect(screen.getByRole('button',{name:'Previous'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Next'})).toBeDisabled();expect(screen.getByText('0 / 0')).not.toHaveAttribute('aria-current');
    await userEvent.click(screen.getByRole('button',{name:'Next'}));
  }
  expect(change).not.toHaveBeenCalled();
});

test('range visible and spoken values stay within the actual native slider bounds',()=>{
  const move=jest.fn();const format=(value:number)=>`${value} units`;
  const view=(min:number,max:number,value:number)=><RangeField label="Volume" min={min} max={max} value={value} format={format} onChange={move}/>;
  const {rerender}=render(view(0,10,25));const field=screen.getByRole('slider',{name:'Volume'});
  expect(field).toHaveValue('10');expect(field).toHaveAttribute('aria-valuetext','10 units');expect(screen.getByText('10 units')).toBeVisible();
  rerender(view(0,10,Number.NaN));expect(field).toHaveValue('5');expect(field).toHaveAttribute('aria-valuetext','5 units');
  rerender(view(12,2,5));expect(field).toHaveValue('12');expect(field).toHaveAttribute('aria-valuetext','12 units');expect(field).toHaveAttribute('max','12');
  rerender(view(0.25,2.75,1.5));expect(field).toHaveValue('1.5');expect(field).toHaveAttribute('aria-valuetext','1.5 units');
  expect(move).not.toHaveBeenCalled();
});

test('accordion keeps accessible relationships stable when translated sections reorder',async()=>{
  const change=jest.fn();const items=[{id:'a b',title:'Shipping',content:'Shipping details'},{id:'العربية 🧭',title:'التفاصيل',content:'نص التفاصيل'}];
  const {rerender}=render(<Accordion items={items} open={items[1].id} onChange={change}/>);
  const button=screen.getByRole('button',{name:'التفاصيل'}),initialId=button.id,panel=screen.getByRole('region',{name:'التفاصيل'});
  const initialPanelId=panel.id;button.focus();
  rerender(<Accordion items={[items[1],items[0]]} open={items[1].id} onChange={change}/>);
  expect(button).toHaveFocus();expect(button.id).toBe(initialId);expect(panel.id).toBe(initialPanelId);
  expect(button).toHaveAttribute('aria-controls',initialPanelId);expect(panel).toHaveAttribute('aria-labelledby',initialId);
  expect(initialPanelId).not.toMatch(/\s/);expect(panel).toHaveTextContent('نص التفاصيل');
  await userEvent.keyboard('{Enter}');expect(change).toHaveBeenLastCalledWith(null);
});

test('native dialog close requests notify the owner, but prop-driven close does not',()=>{
  const proto=HTMLDialogElement.prototype;
  const saved=[proto.showModal,proto.close];
  proto.showModal=function(){this.setAttribute('open','')};
  proto.close=function(){this.removeAttribute('open');this.dispatchEvent(new Event('close'));};
  try{
    const cb=jest.fn();
    const view=(open:boolean)=><Dialog open={open} title="Settings" closeLabel="Close" onClose={cb}>Panel</Dialog>;
    const {rerender}=render(view(true));
    const dialog=screen.getByRole('dialog',{name:'Settings'}) as HTMLDialogElement;
    dialog.close();
    expect(cb).toHaveBeenCalledTimes(1);
    rerender(view(false));
    rerender(view(true));
    expect(dialog).toHaveAttribute('open');
    rerender(view(false));
    expect(dialog).not.toHaveAttribute('open');
    expect(cb).toHaveBeenCalledTimes(1);
  }finally{[proto.showModal,proto.close]=saved;}
});

test('meter normalizes invalid bounds and values before they reach the native control',()=>{
  render(<><MeterField label="Unknown" min={20} max={NaN} value={NaN}/><MeterField label="Reversed" min={80} max={30} value={70}/><MeterField label="High" min={NaN} max={10} value={Infinity}/></>);
  for(const [label,min,max,value] of [['Unknown','20','100','20'],['Reversed','80','80','80'],['High','0','10','10']]){
    const meter=screen.getByRole('meter',{name:label});
    expect(meter).toHaveAttribute('min',min);
    expect(meter).toHaveAttribute('max',max);
    expect(meter).toHaveAttribute('value',value);
  }
});


test('a mixed selection stays mixed until its controlling state changes', async()=>{
  const user=userEvent.setup(); const onChange=jest.fn();
  const view=(state:'none'|'some'|'all')=><SelectionCheckbox label="تحديد الكل" state={state} onChange={onChange}/>;
  const {rerender}=render(view('some'));
  const checkbox=screen.getByRole('checkbox',{name:'تحديد الكل'});
  expect(checkbox).toBePartiallyChecked();
  await user.tab();
  await user.keyboard(' ');
  expect(onChange).toHaveBeenLastCalledWith(true);
  expect(checkbox).toBePartiallyChecked();
  await user.click(checkbox);
  expect(onChange.mock.calls).toEqual([[true],[true]]);
  expect(checkbox).toBePartiallyChecked();
  rerender(view('all'));
  expect(checkbox).toBeChecked();
  expect(checkbox).not.toBePartiallyChecked();
  rerender(view('none'));
  expect(checkbox).not.toBeChecked();
  expect(checkbox).not.toBePartiallyChecked();
});
test('range field tolerates non-finite bounds and falls back to the midpoint',()=>{
  const move=jest.fn();
  render(<><RangeField label="Loose" min={NaN} max={NaN} value={NaN} onChange={move}/><RangeField label="Reversed" min={50} max={30} value={80} onChange={move}/><RangeField label="Fine" min={0} max={1} value={0.5} onChange={move}/></>);
  const loose=screen.getByRole('slider',{name:'Loose'}) as HTMLInputElement;
  expect(loose.min).toBe('0');expect(loose.max).toBe('100');expect(loose.value).toBe('50');expect(loose.step).toBe('1');
  const reversed=screen.getByRole('slider',{name:'Reversed'}) as HTMLInputElement;
  expect(reversed.min).toBe('50');expect(reversed.max).toBe('50');expect(reversed.value).toBe('50');
  const fine=screen.getByRole('slider',{name:'Fine'}) as HTMLInputElement;
  expect(fine.step).toBe('any');
});
test('pagination clamps totals and current pages to safe integers',async()=>{
  const page=jest.fn();
  const {rerender}=render(<Pagination label="P" previous="Prev" next="Next" current={3} total={0} onChange={page}/>);
  expect(screen.getByText('0 / 0')).not.toHaveAttribute('aria-current');
  expect(screen.getByText('Prev')).toBeDisabled();expect(screen.getByText('Next')).toBeDisabled();
  rerender(<Pagination label="P" previous="Prev" next="Next" current={1.9} total={4} onChange={page}/>);
  expect(screen.getByText('1 / 4')).toHaveAttribute('aria-current','page');
  await userEvent.click(screen.getByText('Next'));expect(page).toHaveBeenCalledWith(2);
  rerender(<Pagination label="P" previous="Prev" next="Next" current={NaN} total={2.5} onChange={page}/>);
  expect(screen.getByText('0 / 0')).toBeInTheDocument();
});
