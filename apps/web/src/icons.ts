import type { Html } from 'effect/ui/html'

const paths = {
  folder:
    'M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z',
  down: 'm6 9 6 6 6-6',
  globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c5.4 5.4 5.4 14.6 0 20C6.6 16.6 6.6 7.4 12 2Z',
  up: 'm6 15 6-6 6 6',
  right: 'm9 6 6 6-6 6',
  back: 'M20 12H4m7-7-7 7 7 7',
  bookmark: 'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z',
  moon: 'M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  settings:
    'M9.5 4 10 2h4l.5 2 2.3 1.4 2.2-.5 2 3.5-1.6 1.6v4l1.6 1.6-2 3.5-2.2-.5-2.3 1.4-.5 2h-4l-.5-2-2.3-1.4-2.2.5-2-3.5L4.6 14v-4L3 8.4l2-3.5 2.2.5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  sliders:
    'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 5l11 7-11 7Z',
  forward: 'M4 12h16m-7-7 7 7-7 7',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  close: 'M5 5l14 14M5 19 19 5',
  plus: 'M4 12h16M12 4v16',
  check: 'm4 12 5 5L20 6',
  link: 'M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2',
  external: 'M14 4h6v6m0-6L10 14m0-9H4v15h15v-6',
  edit: 'm4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1ZM14 6l4 4',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
  download: 'M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5',
  upload: 'M4 16v5h16v-5M12 3v13m-5-8 5-5 5 5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  journal: 'M3 4h18v16H3zM14 4v16m0-8h7M6 14h5m-5 3h3',
  list: 'M4 5h16M4 12h16M4 19h16',
  eye: 'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden: 'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 13 7',
  calendar: 'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18',
  chart: 'M4 19V9m7 10V4m7 15v-6',
}
export type Icon = keyof typeof paths | 'gripVertical'
export const icon = <M>(h: Html.H<M>, name: Icon, filled = false) =>
  h.svg
    .class(
      'icon',
      (name === 'back' || name === 'forward' || name === 'right') &&
        'directional',
    )
    .attrs({
      viewBox: '0 0 24 24',
      fill: filled || name === 'gripVertical' ? 'currentColor' : 'none',
      stroke: name === 'gripVertical' ? 'none' : 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .children(
      name === 'gripVertical'
        ? ['4', '12', '20'].flatMap(cy =>
            ['8.5', '15.5'].map(cx => h.circle.attrs({ cx, cy, r: '1.8' })),
          )
        : h.path.attr('d', paths[name]),
    )
