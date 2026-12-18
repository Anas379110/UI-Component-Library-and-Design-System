import {render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Theme,Button,Badge,Panel,TextField,SelectField,Checkbox,RadioGroup,Progress,Notice,Disclosure,Tabs} from '../src/components';
const tabs=[{id:'one',label:'First',content:'Alpha'},{id:'two',label:'Second',content:'Beta'},{id:'three',label:'Third',content:'Gamma'}];
test('theme attributes and landmarks',()=>{render(<Theme mode="dark" dir="rtl" lang="ar"><Panel title="عنوان"><Badge>Label</Badge></Panel></Theme>);const label=screen.getByText('Label');expect(label.closest('[data-theme]')).toHaveAttribute('dir','rtl');expect(label.closest('[data-theme]')).toHaveAttribute('lang','ar');expect(screen.getByRole('region',{name:'عنوان'})).toContainElement(label);});
test('button defaults to non-submit and accepts disabled and submit',async()=>{const click=jest.fn();render(<><Button onClick={click}>Run</Button><Button variant="secondary" type="submit" disabled>Save</Button></>);await userEvent.click(screen.getByText('Run'));expect(click).toHaveBeenCalledTimes(1);expect(screen.getByText('Run')).toHaveAttribute('type','button');expect(screen.getByText('Save')).toBeDisabled();});
test('text and select announce instructions and invalidity',async()=>{render(<><TextField label="Name" description="Required hint" error="Enter a name" aria-describedby="extra"/><span id="extra">Extra</span><SelectField label="Choice" id="choice" error="Pick one"><option value="a">A</option><option value="b">B</option></SelectField><TextField label="Other" id="other"/><SelectField label="More" description="Choose wisely"><option>X</option></SelectField></>);expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Required hint Enter a name Extra');expect(screen.getByLabelText('Name')).toBeInvalid();expect(screen.getByLabelText('Choice')).toHaveAccessibleDescription('Pick one');expect(screen.getByLabelText('Other')).not.toHaveAttribute('aria-describedby');expect(screen.getByLabelText('More')).toHaveAccessibleDescription('Choose wisely');await userEvent.selectOptions(screen.getByLabelText('Choice'),'b');expect(screen.getByLabelText('Choice')).toHaveValue('b');});
test('checkbox and radio use native interactions',async()=>{const change=jest.fn();render(<><Checkbox label="Remember"/><RadioGroup label="Color" value="r" name="colors" onChange={change} items={[{value:'r',label:'Red'},{value:'g',label:'Green',disabled:true},{value:'b',label:'Blue'}]}/><RadioGroup label="Shape" items={[{value:'round',label:'Round'}]}/></>);await userEvent.click(screen.getByLabelText('Remember'));expect(screen.getByLabelText('Remember')).toBeChecked();expect(screen.getByLabelText('Red')).toBeChecked();expect(screen.getByLabelText('Green')).toBeDisabled();await userEvent.click(screen.getByLabelText('Blue'));expect(change).toHaveBeenCalledWith('b');await userEvent.click(screen.getByLabelText('Round'));expect(screen.getByLabelText('Round')).toBeChecked();});
test('handles numeric bounds and status levels and disclosure',async()=>{render(<><Progress label="Value" value={150}/><Progress label="Unknown" value={NaN} max={0}/><Progress label="No value"/><Progress label="Low" value={-3} max={10}/><Notice>Okay</Notice><Notice urgency="alert">Stop</Notice><Disclosure label="Details">Inside</Disclosure><Disclosure label="Expanded" open>More</Disclosure></>);expect(screen.getByLabelText('Value')).toHaveAttribute('value','100');expect(screen.getByLabelText('Unknown')).not.toHaveAttribute('value');expect(screen.getByLabelText('No value')).not.toHaveAttribute('value');expect(screen.getByLabelText('Low')).toHaveAttribute('value','0');expect(screen.getByRole('status')).toHaveTextContent('Okay');expect(screen.getByRole('alert')).toHaveTextContent('Stop');await userEvent.click(screen.getByText('Details'));expect(screen.getByText('Details').parentElement).toHaveAttribute('open');expect(screen.getByText('Expanded').parentElement).toHaveAttribute('open');});
test('tabs switch by keyboard and click and wrap in LTR',async()=>{const u=userEvent.setup();render(<Tabs label="Sections" items={tabs}/>);const list=screen.getByRole('tablist',{name:'Sections'});const [a,b,c]=within(list).getAllByRole('tab');a.focus();await u.keyboard('{ArrowLeft}');expect(c).toHaveFocus();await u.keyboard('{ArrowRight}');expect(a).toHaveFocus();await u.keyboard('{End}');expect(c).toHaveAttribute('aria-selected','true');await u.keyboard('{Home}');expect(a).toHaveAttribute('aria-selected','true');await u.click(b);expect(screen.getByRole('tabpanel')).toHaveTextContent('Beta');});
test('RTL navigation reverses arrows and supports empty lists',async()=>{const u=userEvent.setup();const {rerender}=render(<Tabs dir="rtl" label="RTL" items={tabs}/>);const a=screen.getByText('First');a.focus();await u.keyboard('{ArrowLeft}');expect(screen.getByText('Second')).toHaveFocus();await u.keyboard('{ArrowRight}');expect(a).toHaveFocus();await u.keyboard('{End}');rerender(<Tabs label="RTL" items={tabs.slice(0,1)}/>);expect(screen.getByRole('tabpanel')).toHaveTextContent('Alpha');rerender(<Tabs label="RTL" items={[]}/>);expect(screen.queryByRole('tablist')).not.toBeInTheDocument();});

test('theme defaults to English, LTR and light, while unrelated tab keys preserve focus',async()=>{
  render(<Theme><Tabs label="Pages" items={tabs}/></Theme>);const a=screen.getByRole('tab',{name:'First'}),b=screen.getByRole('tab',{name:'Second'});const wrapper=a.closest('.fu-theme');
  expect(wrapper).toHaveAttribute('lang','en');expect(wrapper).toHaveAttribute('dir','ltr');expect(wrapper).toHaveAttribute('data-theme','light');
  a.focus();await userEvent.keyboard('{ArrowDown}');expect(a).toHaveFocus();expect(a).toHaveAttribute('aria-selected','true');expect(b).toHaveAttribute('aria-selected','false');
});

test('tabs inherit RTL from the nearest theme and allow an explicit local direction override',async()=>{
  const u=userEvent.setup();const view=(dir?:'ltr'|'rtl')=><Theme dir="rtl" lang="ar"><Tabs dir={dir} label="Pages" items={tabs}/></Theme>;const {rerender}=render(view());
  const first=screen.getByRole('tab',{name:'First'}),second=screen.getByRole('tab',{name:'Second'});expect(first.closest('.fu-tabs')).toHaveAttribute('dir','rtl');
  first.focus();await u.keyboard('{ArrowLeft}');expect(second).toHaveFocus();
  rerender(view('ltr'));expect(first.closest('.fu-tabs')).toHaveAttribute('dir','ltr');await u.keyboard('{ArrowLeft}');expect(first).toHaveFocus();
  rerender(<Theme dir="rtl"><Theme dir="ltr"><Tabs label="Pages" items={tabs}/></Theme></Theme>);expect(screen.getByRole('tab',{name:'First'}).closest('.fu-tabs')).toHaveAttribute('dir','ltr');
});

test('tabs keep the selected item and its focus when items are reordered',async()=>{
  const u=userEvent.setup();const {rerender}=render(<Tabs label="Pages" items={tabs}/>);
  const second=screen.getByRole('tab',{name:'Second'});
  await u.click(second);
  const stableTabId=second.id,stablePanelId=screen.getByRole('tabpanel').id;
  rerender(<Tabs label="Pages" items={[tabs[1],tabs[2],tabs[0]]}/>);
  expect(second).toHaveFocus();
  expect(second.id).toBe(stableTabId);
  expect(screen.getByRole('tabpanel').id).toBe(stablePanelId);
  expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby',stableTabId);
  expect(second).toHaveAttribute('aria-selected','true');
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Beta');
  expect(second.getAttribute('aria-controls')).toBe(screen.getByRole('tabpanel').id);
  await u.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab',{name:'Third'})).toHaveFocus();
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Gamma');
  rerender(<Tabs label="Pages" items={[tabs[1],tabs[0]]}/>);
  expect(second).toHaveAttribute('aria-selected','true');
  expect(screen.getByRole('tabpanel')).toHaveTextContent('Beta');
  rerender(<Tabs label="Pages" items={[tabs[1],tabs[0],tabs[2]]}/>);
  expect(second).toHaveAttribute('aria-selected','true');
});


test('tab and panel IDs are unique across instances and safe with multilingual item IDs',()=>{
  const items=[{id:'a b',label:'One',content:'A'},{id:'a%20b',label:'Two',content:'B'},{id:'الحساب 🧭',label:'Three',content:'C'}];
  render(<><Tabs label="First set" items={items}/><Tabs label="Second set" items={items}/></>);
  const allTabs=screen.getAllByRole('tab');
  expect(new Set(allTabs.map(tab=>tab.id)).size).toBe(6);
  for(const tab of allTabs){
    const target=tab.getAttribute('aria-controls')!;
    expect(target).not.toMatch(/\s/);
    const panel=document.getElementById(target);
    expect(panel).toHaveAttribute('aria-labelledby',tab.id);
  }
});

test('tabs restore focus when the focused tab is removed without stealing outside focus',async()=>{
  const u=userEvent.setup();
  const view=(items:typeof tabs)=><><button>Outside tabs</button><Tabs label="Pages" items={items}/></>;
  const {rerender}=render(view(tabs));
  await u.click(screen.getByRole('tab',{name:'Second'}));
  rerender(view([tabs[0],tabs[2]]));
  const fallback=screen.getByRole('tab',{name:'First'});
  expect(fallback).toHaveFocus();
  expect(fallback).toHaveAttribute('aria-selected','true');
  await u.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab',{name:'Third'})).toHaveFocus();
  const outside=screen.getByRole('button',{name:'Outside tabs'});
  await u.click(outside);
  rerender(view([tabs[0]]));
  expect(outside).toHaveFocus();
});

test.each(['ltr','rtl'] as const)('returns focus when a focused tab panel is removed in %s',async dir=>{
  const u=userEvent.setup();
  const items=[{...tabs[0],content:<button>First action</button>},{...tabs[1],content:<button>Second action</button>},tabs[2]];
  const view=(next:typeof items)=><><button>Outside tabs</button><Tabs dir={dir} label="Sections" items={next}/></>;
  const {rerender}=render(view(items));
  const second=screen.getByRole('tab',{name:'Second'});
  await u.click(second);
  await u.tab();expect(screen.getByRole('tabpanel')).toHaveFocus();
  await u.tab();expect(screen.getByRole('button',{name:'Second action'})).toHaveFocus();
  rerender(view([items[0],items[2]]));
  const first=screen.getByRole('tab',{name:'First'});
  expect(first).toHaveFocus();expect(first).toHaveAttribute('aria-selected','true');
  await u.keyboard(dir==='rtl'?'{ArrowLeft}':'{ArrowRight}');
  expect(screen.getByRole('tab',{name:'Third'})).toHaveFocus();
  await u.tab();expect(screen.getByRole('tabpanel')).toHaveFocus();
  rerender(view([items[0]]));expect(first).toHaveFocus();
  await u.click(screen.getByRole('button',{name:'Outside tabs'}));
  rerender(view([]));expect(screen.getByRole('button',{name:'Outside tabs'})).toHaveFocus();
});
