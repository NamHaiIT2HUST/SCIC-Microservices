import { DoorOpen, GitBranch, Waypoints } from 'lucide-react';
import GraphView from '../components/graph/GraphView';
import Header from '../components/layout/Header';
import { useFireStore } from '../store/useFireStore';

export default function GraphPage() {
  const graph = useFireStore((s) => s.graph);

  return (
    <div className="app-container">
      <Header />
      <div className="page-scroll">
        <div className="page-header">
          <div>
            <h1>Sơ đồ tòa nhà</h1>
          </div>
        </div>

        <div className="stat-grid">
          <div className="card stat-card">
            <span className="stat-label"><Waypoints size={12} /> Số node</span>
            <span className="stat-value">{graph?.nodes.length ?? '–'}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label"><GitBranch size={12} /> Số cạnh kết nối</span>
            <span className="stat-value">{graph?.edges.length ?? '–'}</span>
          </div>
          <div className="card stat-card normal">
            <span className="stat-label"><DoorOpen size={12} /> Lối thoát hiểm</span>
            <span className="stat-value">{graph?.exits.join(', ') ?? '–'}</span>
          </div>
        </div>

        <div className="card" style={{ padding: '10px' }}>
          <GraphView />
        </div>
      </div>
    </div>
  );
}
