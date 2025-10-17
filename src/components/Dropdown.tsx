// src/components/Dropdown.tsx
import React from 'react';

type Props = {
  label: React.ReactNode;
  children: React.ReactNode;
  align?: 'left'|'right';
  className?: string;
};

export default function Dropdown({ label, children, align='right', className='' }: Props){
  const [open,setOpen]=React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(()=>{
    function onDoc(e: MouseEvent){ if(!ref.current) return; if(!ref.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener('click', onDoc);
    return ()=> document.removeEventListener('click', onDoc);
  },[]);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        className="bg-white border rounded-xl h-[45px] px-3 flex items-center hover:shadow-sm"
        onClick={()=>setOpen(v=>!v)}
        aria-expanded={open}
      >
        {label}
        <span className={`ml-2 transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
      </button>
      {open && (
        <div className={`absolute mt-2 z-20 dropdown-shadow bg-white border rounded-xl p-3 text-sm whitespace-nowrap ${align==='right'?'right-0':'left-0'}`}>
          {children}
        </div>
      )}
    </div>
  );
}
