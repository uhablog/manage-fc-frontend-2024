'use client'
import { AccountBalance, AdminPanelSettings, EmojiEvents, Groups, Home } from "@mui/icons-material";
import { BottomNavigation, BottomNavigationAction } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminAccess } from "@/libs/useAdminAccess";

const nav_items = [
  {
    value: '/conventions',
    label: '大会',
    icon: <Home/>,
    href: '/conventions'
  },
  {
    value: '/user',
    label: 'ユーザー',
    icon: <AccountBalance/>,
    href: '/user'
  },
  {
    value: '/members',
    label: 'メンバー',
    icon: <Groups/>,
    href: '/members'
  },
  {
    value: '/rankings',
    label: 'ランキング',
    icon: <EmojiEvents/>,
    href: '/rankings'
  },
];

const MobileBottomNav = () => {

  const pathname = usePathname();
  const value = pathname.startsWith('/rankings') ? '/rankings'
    : pathname.startsWith('/members') ? '/members'
    : pathname.startsWith('/user') ? '/user'
    : pathname.startsWith('/admin') ? '/admin/players' : '/conventions';
  const isAdmin = useAdminAccess();
  const visibleItems = isAdmin
    ? [
        ...nav_items,
        { value: '/admin/players', label: '管理', icon: <AdminPanelSettings/>, href: '/admin/players' }
      ]
    : nav_items;

  return (
    <BottomNavigation
      value={value}
      showLabels
      sx={{
        display: { xs: 'flex', md: 'none' }, // xsからsmまで表示、md以上で非表示
        width: '100%',
        position: 'fixed',
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      {visibleItems.map((item, index) => (
        <BottomNavigationAction key={index} value={item.value} label={item.label} icon={item.icon} LinkComponent={Link} href={item.href}
          sx={{ minWidth: 0, px: 0.5, '& .MuiBottomNavigationAction-label': { whiteSpace: 'nowrap', fontSize: 11, '&.Mui-selected': { fontSize: 11 } } }} />
      ))}
    </BottomNavigation>
  )
};

export default MobileBottomNav;
