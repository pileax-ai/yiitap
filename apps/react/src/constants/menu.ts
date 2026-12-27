export interface MenuItem {
  key: string
  label: string
  to: string
}

export const menuItems: MenuItem[] = [
  {
    key: 'home',
    label: 'Home',
    to: '/',
  },
  {
    key: 'code-editor',
    label: 'Code Editor',
    to: '/code/editor',
  },
]
