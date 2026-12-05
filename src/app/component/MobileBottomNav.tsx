'use client'
import { AccountBalance, EmojiEvents, Groups, Home, Newspaper } from "@mui/icons-material";
import { BottomNavigation, BottomNavigationAction } from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
  { value: '/transfers', label: 'ニュース', icon: <Newspaper/>, href: '/transfers' },
];

const MobileBottomNav = () => {

  const pathname = usePathname();
  const value = pathname.startsWith('/transfers') ? '/transfers'
    : pathname.startsWith('/rankings') ? '/rankings'
    : pathname.startsWith('/members') ? '/members'
    : pathname.startsWith('/user') ? '/user'
    : pathname.startsWith('/admin') ? '/user' : '/conventions';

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
      {nav_items.map((item, index) => (
        <BottomNavigationAction key={index} value={item.value} label={item.label} icon={item.icon} LinkComponent={Link} href={item.href}
          sx={{ minWidth: 0, px: 0.5, '& .MuiBottomNavigationAction-label': { whiteSpace: 'nowrap', fontSize: 11, '&.Mui-selected': { fontSize: 11 } } }} />
      ))}
    </BottomNavigation>
  )
};

export default MobileBottomNav;
