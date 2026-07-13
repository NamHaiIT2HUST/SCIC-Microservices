import { useEffect } from 'react';
import { useFireStore, type NodeData } from './store/useFireStore';
import Header from './components/layout/Header';
import NodeList from './components/sidebar/NodeList';
import NodeDetail from './components/sidebar/NodeDetail';
import BuildingMap from './components/map/BuildingMap';

function App() {
  const { setNodes, setFireStatus, setPaths, setGraph, setIsConnected } = useFireStore();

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

    fetchData(); // Lần đầu
    const intervalId = setInterval(fetchData, 2000);

    // Mock Fire Status & Paths (chờ Rust engine tích hợp xong mới lấy thật)
    setFireStatus(false, []);
    setPaths([]);
    setGraph({});

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [setNodes, setFireStatus, setPaths, setGraph, setIsConnected]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-900 text-slate-100 font-sans selection:bg-accent selection:text-white">
      <Header />
      
      {/* Alert Banner */}
      {useFireStore.getState().hasGlobalFire && (
        <div className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 text-white font-sans text-sm font-bold tracking-widest flex items-center justify-center gap-3 py-2.5 z-20 relative shadow-[0_4px_15px_rgba(220,38,38,0.5)] animate-pulse">
          <span className="text-xl">⚠</span>
          <span>PHÁT HIỆN CHÁY — HỆ THỐNG ĐANG KÍCH HOẠT SƠ TÁN TOÀN DIỆN</span>
          <span className="text-xl">⚠</span>
        </div>
      )}

      <div className="flex-1 grid grid-cols-[300px_1fr_320px] overflow-hidden">
        <NodeList />
        <div className="relative z-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]">
          <BuildingMap />
        </div>
        <NodeDetail />
      </div>
    </div>
  );
}

export default App;
