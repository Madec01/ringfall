const emblems = {
  vault:
    'M2 12V8Q2 4 6 4H18Q22 4 22 8V12ZM3 12V20H21V12M7 4V20M17 4V20M11 10H13V15H11Z',
  more105:
    'M12 1L17 6L12 11L7 6ZM6 7L11 12L6 17L1 12ZM18 7L23 12L18 17L13 12ZM12 13L17 18L12 23L7 18Z',
  edit: 'M3 19L14 8M2 17L6 21M10 5L17 2L22 7L19 11L17 9L14 12L9 7ZM14 17H22L20 21H12Z',
  book: 'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21M5 8L9 9M15 9L19 8M5 12L9 13M15 13L19 12',
  runeMenu:
    'M12 1L21 8L18 18L12 23L6 18L3 8ZM12 5V18M12 6L16 10L8 15M8 9L12 12',
  fieldGuide: 'M12 2A10 10 0 1 1 11.99 2M17 6L14 14L7 18L10 10ZM10 10L14 14',
  labMenu:
    'M8 2H16M10 2V9L3 19Q2 22 6 22H18Q22 22 21 19L14 9V2M7 14Q10 12 13 14T18 14M9 18H10M14 17H15',
}
export function decorate() {
  for (const [id, path] of Object.entries(emblems)) {
    const button = document.getElementById(id)
    if (!button.querySelector('svg'))
      button.insertAdjacentHTML(
        'afterbegin',
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
          path +
          '"/></svg>',
      )
  }
}
