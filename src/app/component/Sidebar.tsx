'use client';
import { Box, Drawer, List, ListItem, ListItemIcon, Link as MuiLink, Typography, useTheme } from "@mui/material";
import { AccountBox, AdminPanelSettings, EmojiEvents, Groups, Home, Newspaper } from "@mui/icons-material";
import NextLink from "next/link";
import { useAdminAccess } from "@/libs/useAdminAccess";

const list_items = [
  { title: '移籍ニュース', icon: <Newspaper/>, href: '/transfers' },
  {
    title: '大会一覧',
    icon: <Home/>,
    href: '/conventions'
  },
  {
    title: 'メンバー',
    icon: <Groups/>,
    href: '/members'
  },
  {
    title: 'ランキング',
    icon: <EmojiEvents/>,
    href: '/rankings'
  },
];

const bottom_items = [
  {
    title: 'ユーザー情報',
    icon: <AccountBox/>,
    href: '/user'
  }
]

const drawerWidth = 240;

function Sidebar() {

  const theme = useTheme();
  const isAdmin = useAdminAccess();
  const visibleBottomItems = isAdmin
    ? [
        { title: '管理', icon: <AdminPanelSettings/>, href: '/admin/players' },
        ...bottom_items
      ]
    : bottom_items;

  return (
    <>
      <Drawer 
        variant="permanent"
        anchor="left"
        sx={{
          [theme.breakpoints.up('md')]: {
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          },
          [theme.breakpoints.down('sm')]: {
            width: 0, // これを追加
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              display: 'none',
            },
          },
        }}
      >
        <Box sx={{ overflow: 'auto' }} >
          <List>
            {list_items.map(( item, index ) => (
              <MuiLink component={NextLink} underline="none" href={item.href} key={index}>
                <ListItem>
                  <ListItemIcon>
                    {item.icon}
                  </ListItemIcon>
                  <Typography component='div' sx={{ color: 'black' }} >{item.title}</Typography>
                </ListItem>
              </MuiLink>
            ))}
          </List>
        </Box>
        {/* これ以降の記述はサイドバーの下に表示される */}
        <Box flexGrow={1} /> {/* This will push the content below it to the bottom */}
        <Box>
          <List>
            {visibleBottomItems.map(( item, index ) => (
              <MuiLink component={NextLink} underline="none" href={item.href} key={index}>
                <ListItem>
                  <ListItemIcon>
                    {item.icon}
                  </ListItemIcon>
                  <Typography component='div' sx={{ color: 'black' }} >{item.title}</Typography>
                </ListItem>
              </MuiLink>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  )
};

export default Sidebar;
