/** Id của vùng nội dung ứng với một tab, để `aria-controls` và `role="tabpanel"` khớp nhau. */
export function tabPanelProps(idPrefix: string, id: string) {
  return {
    id: `${idPrefix}-panel-${id}`,
    role: 'tabpanel' as const,
    'aria-labelledby': `${idPrefix}-tab-${id}`,
    tabIndex: 0,
  }
}
