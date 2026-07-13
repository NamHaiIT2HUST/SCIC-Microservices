import { useEffect, useState } from 'react';
import { useFireStore } from '../../store/useFireStore';
import { Flame } from 'lucide-react';

export default function Header() {
  const hasGlobalFire = useFireStore((state) => state.hasGlobalFire);
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('vi', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex items-center justify-between px-6 h-14 bg-panel border-b border-border1 relative shadow-sm z-10">
      <div className="font-cond text-2xl font-bold tracking-widest text-accent uppercase flex items-center gap-2">
        <Flame className="w-6 h-6 text-fire" />
        Fire<span className="text-fire">Guard</span>
      </div>
      
      <div className="flex items-center gap-5">
        <div className={`flex items-center gap-2 font-sans text-xs font-bold px-4 py-1.5 rounded-full border transition-colors ${
          hasGlobalFire 
            ? 'bg-red-50 border-critical text-critical' 
            : 'bg-bg2 border-border1 text-muted'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            hasGlobalFire 
              ? 'bg-critical shadow-[0_0_8px_rgba(220,38,38,0.6)] blink-dot' 
              : 'bg-safe shadow-[0_0_6px_rgba(5,150,105,0.4)] pulse-dot'
          }`}></div>
          <span>{hasGlobalFire ? 'CÓ CHÁY!' : 'SAFE'}</span>
        </div>
        <div className="font-mono text-[13px] font-semibold text-muted">
          {time}
        </div>
      </div>
    </header>
  );
}
