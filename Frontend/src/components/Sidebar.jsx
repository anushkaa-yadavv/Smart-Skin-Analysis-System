import { NavLink } from "react-router-dom";


import {
  Home,
  Search,
  Calendar,
  CheckSquare,
  TrendingUp,
  BookOpen,
  User,
  Settings,
  LogOut,
  Leaf,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import logoMark from "../assets/logo-mark.png";

const navItems = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/skin-analysis", label: "Skin Analysis", icon: Search },
  { to: "/wellness-plan", label: "Wellness Plan", icon: Calendar },
  { to: "/daily-tracker", label: "Daily Tracker", icon: CheckSquare },
  { to: "/progress", label: "Progress", icon: TrendingUp },
  { to: "/home-remedies", label: "Home Remedies", icon: Leaf },
  { to: "/knowledge-support", label: "Knowledge & Support", icon: BookOpen },
];

export default function Sidebar() {
  const { logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition ${
      isActive
        ? "bg-[#7A4F2F] text-white font-semibold shadow-sm"
        : "text-[#2B2523] font-medium hover:bg-[#E3D4BF] hover:text-[#1A1817]"
    }`;

  return (
    <div className="w-64 min-h-screen bg-[#EFE5D6] border-r border-[#DCCDB8] flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center gap-2 mb-8 px-2">
          <img src={logoMark} alt="" className="w-12 h-12 object-contain" />
          <span className="text-xl font-bold text-[#6B4429] tracking-tight">
            skinfix
          </span>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-1">
        <div className="border-t border-[#D2C2AA] mb-2" />
        <NavLink to="/profile" className={linkClass}>
          <User className="w-4 h-4" />
          Profile
        </NavLink>
        <NavLink to="/settings" className={linkClass}>
          <Settings className="w-4 h-4" />
          Settings
        </NavLink>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-[#2B2523] hover:bg-[#E3D4BF] hover:text-[#1A1817] transition text-left"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}