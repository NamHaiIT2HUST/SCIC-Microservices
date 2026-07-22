import { useEffect } from 'react';
import { useFireStore, type NodeData } from './store/useFireStore';
import Header from './components/layout/Header';
import NodeList from './components/sidebar/NodeList';
import NodeDetail from './components/sidebar/NodeDetail';
import BuildingMap from './components/map/BuildingMap';

function App() {
  const { setNodes, setFireStatus, setPaths, setGraph, setIsConnected } = useFireStore();
  // BUG-02 fix: dùng hook đúng cách — subscribe vào Zustand, re-render khi hasGlobalFire đổi
  const hasGlobalFire = useFireStore((state) => state.hasGlobalFire);

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/status');
        if (!res.ok) throw new Error('Network response was not ok');
        
        const data: NodeData[] = await res.json();
        
        if (isMounted) {
          if (Array.isArray(data)) {
            setNodes(data);
            setIsConnected(true);
          } else {
            console.warn("API trả về dữ liệu không phải là mảng:", data);
            setIsConnected(false);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Lỗi khi kết nối tới API Gateway:", err);
          setIsConnected(false);
        }
      }
    };

    // BUG-03 fix: fetch fire status thật từ backend (thay mock cứng)
    const fetchFireStatus = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/fire/status');
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted) {
          setFireStatus(
            data.has_fire ?? false,
            Array.isArray(data.fire_nodes) ? data.fire_nodes : []
          );
        }
      } catch (err) {
        console.warn("Không fetch được fire/status:", err);
      }
    };

    // BUG-03 fix: fetch evacuation paths thật từ backend (thay mock cứng)
    const fetchPaths = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/evacuate/all');
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted) {
          setPaths(Array.isArray(data.paths) ? data.paths : []);
        }
      } catch (err) {
        console.warn("Không fetch được evacuate/all:", err);
      }
    };

    fetchData();
    fetchFireStatus();
    fetchPaths();
    setGraph({});
    const intervalId = setInterval(() => {
      fetchData();
      fetchFireStatus();
      fetchPaths();
    }, 2000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [setNodes, setFireStatus, setPaths, setGraph, setIsConnected]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-900 text-slate-100 font-sans selection:bg-accent selection:text-white">
      <Header />
      
      {/* Alert Banner — BUG-02 fix: dùng hasGlobalFire từ hook, không dùng .getState() */}
      {hasGlobalFire && (
        <div className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 text-white font-sans text-sm font-bold tracking-widest flex items-center justify-center gap-3 py-2.5 z-20 relative shadow-[0_4px_15px_rgba(220,38,38,0.5)] animate-pulse">
          <span className="text-xl">⚠</span>
          <span>PHÁT HIỆN CHÁY — HỆ THỐNG ĐANG KÍCH HOẠT SƠ TÁN TOÀN DIỆN</span>
          <span className="text-xl">⚠</span>
        </div>
      )}

      <div className="flex-1 grid grid-cols-[300px_1fr_320px] overflow-hidden">
        <NodeList />
        <div className="relative z-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] min-h-0">
          <BuildingMap />
        </div>
        <NodeDetail />
      </div>
    </div>
  );
}

export default App;
