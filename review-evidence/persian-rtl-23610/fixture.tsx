import React from 'react';
import { createRoot } from 'react-dom/client';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { NextBanner } from '@/pages/home/banner';
import { Modal } from '@/components/ui/modal/modal';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

function Controls() {
  return <div className="fixture-controls">
    <div>گزینه‌ها / Radio group</div>
    <RadioGroup defaultValue="one" className="fixture-radio">
      {['one','two','three'].map((v,i)=><label key={v}><RadioGroupItem value={v} aria-label={v}/><span>{['یک','دو','سه'][i]}</span></label>)}
    </RadioGroup>
    <div>انتخاب / Select</div>
    <Select defaultValue="a"><SelectTrigger aria-label="Choice"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">گزینه اول</SelectItem><SelectItem value="b">گزینه دوم</SelectItem></SelectContent></Select>
  </div>
}
async function init() {
  await i18n.use(initReactI18next).init({lng:'fa',fallbackLng:'en',resources:{fa:{translation:{header:{welcome:'خوش آمدید به'},modal:{cancelText:'لغو',okText:'تأیید'}}},en:{translation:{header:{welcome:'Welcome to'},modal:{cancelText:'Cancel',okText:'OK'}}}}});
  document.documentElement.dir='rtl';
  createRoot(document.getElementById('app')!).render(<NextBanner/>);
  (window as any).showPortal=()=>Modal.show({visible:true,onVisibleChange:()=>{},title:'پنجره مستقل',children:<Controls/>});
  (window as any).showStatic=()=>Modal.confirm({title:'پنجره تأیید',content:<Controls/>});
  (window as any).switchEnglish=async()=>{await i18n.changeLanguage('en');document.documentElement.dir='ltr'};
}
void init();
