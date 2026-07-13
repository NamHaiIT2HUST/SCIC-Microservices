import { useEffect } from 'react';
import { useFireStore } from './store/useFireStore';
import Header from './components/layout/Header';
import NodeList from './components/sidebar/NodeList';
import NodeDetail from './components/sidebar/NodeDetail';
import BuildingMap from './components/map/BuildingMap';

function App() {
  const { setNodes, setFireStatus, setPaths, setGraph, setIsConnected } = useFireStore();

  useEffect(() => {
    // Tạm thời khởi tạo mock data để UI có thể hiển thị đẹp mắt
    const mockNodes = Array.from({ length: 20 }).map((_, i) => ({
      node_id: i + 1,
      temperature: 25 + Math.random() * 10 + (i === 4 ? 60 : 0),
      smoke: 10 + Math.random() * 20 + (i === 4 ? 350 : 0),
      flame: i === 4,
      battery: 100 - Math.floor(Math.random() * 10),
      status: 1,
      timestamp: Date.now()
    }));

    setNodes(mockNodes);
    
    setFireStatus(true, [{
      node_id: 5,
      is_fire: true,
      fire_probability: 0.98,
      risk_level: 'Critical'
    }]);

    setPaths([{
      node_id: 5,
      path: [5, 4, 3, 8, 13, 18, 19, 20],
      total_weight: 45.5,
      exit_node: 20
    }]);

    setGraph({}); // Dummy graph
    setIsConnected(true);

    // TODO: Sẽ kết nối Websocket thật vào Gateway ở Phase 3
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
