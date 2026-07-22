import { NavLink } from 'react-router-dom';
import { Home, History, Shield, Waypoints } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: Home, title: 'Giám sát' },
  { to: '/graph', icon: Waypoints, title: 'Sơ đồ tòa nhà' },
  { to: '/logs', icon: History, title: 'Lịch sử cảnh báo' },
];

export default function SidebarNav() {
  return (
    <nav className="side-nav">
      <div className="brand">
        <Shield size={30} />
      </div>

      {NAV_ITEMS.map(({ to, icon: Icon, title }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
          title={title}
        >
          <Icon size={22} />
        </NavLink>
      ))}

      <div className="nav-spacer" />
    </nav>
  );
}
