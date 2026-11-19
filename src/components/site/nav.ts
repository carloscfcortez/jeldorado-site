export const NAV_ITEMS = [
  { href: '/', label: 'Início' },
  { href: '/materiais', label: 'Materiais' },
  { href: '/trabalhos', label: 'Trabalhos' },
  { href: '/sobre', label: 'Sobre nós' },
  { href: '/contato', label: 'Contato' },
] as const;

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}
