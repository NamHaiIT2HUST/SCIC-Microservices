import { useEffect } from 'react';
import { useFireStore, NodeData } from './store/useFireStore';
import Header from './components/layout/Header';
import NodeList from './components/sidebar/NodeList';
import NodeDetail from './components/sidebar/NodeDetail';
import BuildingMap from './components/map/BuildingMap';

function App() {
  const { setNodes, setFireStatus, setPaths, setGraph, setIsConnected } = useFireStore();

  useEffect(() => {
    // Polling API Gateway mỗi 2 giây
    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:8080/api/status');
        if (res.ok) {
          const data: NodeData[] = await res.json();
          setNodes(data);
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        console.error("Lỗi khi kết nối tới API Gateway:", err);
        setIsConnected(false);
      }
    };

    fetchData(); // Lần đầu
    const intervalId = setInterval(fetchData, 2000);

    // Mock Fire Status & Paths (chờ Rust engine tích hợp xong mới lấy thật)
    setFireStatus(false, []);
    setPaths([]);
    setGraph({});

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg text-textMain font-sans">
      <Header />
      
      {/* Alert Banner */}
      {useFireStore.getState().hasGlobalFire && (
        <div className="bg-gradient-to-r from-red-500 via-orange-500 to-red-500 text-white font-sans text-sm font-bold tracking-widest flex items-center justify-center gap-3 py-2 z-20 relative shadow-md">
          <span className="blink-dot text-lg">⚠</span>
          <span>PHÁT HIỆN CHÁY — HỆ THỐNG ĐANG KÍCH HOẠT SƠ TÁN</span>
        </div>
      )}

      <div className="flex-1 grid grid-cols-[280px_1fr_300px] overflow-hidden">
        <NodeList />
        <BuildingMap />
        <NodeDetail />
      </div>
    </div>
  );
}

export default App;
