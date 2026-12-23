// Direct PDI host. The native Lux host normally supplies these two Tailwind layers.
// The modules have already registered their custom elements when this runs.
export function mount(classes, base, app) {
  // Direct SDK pages expose the same-origin session token as g_ck. Lux uses this name.
  globalThis.__CSRF_TOKEN__ ??= globalThis.g_ck;
  // This standalone host has no chat shell. Set the widget loader's shared promise
  // only here so it does not request optional AI engagement bundles from /aiux.
  globalThis.__AIEX_LOAD_PROMISE__ ??= Promise.resolve();
  const sheets=[base,app].map(css=>{
    const sheet=new CSSStyleSheet();
    sheet.replaceSync(css);
    return sheet;
  });
  document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheets[0]];
  for (const component of classes) {
    component.elementStyles=[...sheets,...component.elementStyles];
  }
  const [PortalLayout,Dashboard]=classes;
  const shell=new PortalLayout();
  shell.append(new Dashboard());
  document.getElementById('app').replaceChildren(shell);
}
