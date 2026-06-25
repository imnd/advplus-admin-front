// Внутренние константы и состояние модуля
export const CONTAINER: HTMLElement | null = typeof window !== 'undefined' ? document.documentElement : null;
export const LAYOUT_BREAKPOINT = 992;
export const RESIZE_DELAY = 200;

interface Listener {
  event: string;
  namespace: string | null;
  callback: () => void;
}

let _curStyle: string | null = null;
let _styleEl: HTMLStyleElement | null = null;
let _resizeTimeout: ReturnType<typeof setTimeout> | null = null;
let _resizeCallback: (() => void) | null = null;
let _transitionCallback: ((t: TransitionEvent | { target: HTMLElement | null }) => void) | null = null;
let _transitionCallbackTimeout: ReturnType<typeof setTimeout> | null = null;
let _listeners: Listener[] = [];
let _initialized = false;
let _autoUpdate = false;

// Внутреннее состояние для мышиных событий (ранее свойства объекта)
const _mouseState: {
  _sidenavMouseEnter: ((e: MouseEvent | TouchEvent) => void) | null;
  _sidenavMouseLeave: (() => void) | null;
  _windowTouchStart: ((e: TouchEvent) => void) | null;
} = {
  _sidenavMouseEnter: null,
  _sidenavMouseLeave: null,
  _windowTouchStart: null
};

// Внутренние хелперы
function _addClass(t: string, e: HTMLElement | null = CONTAINER): void {
  if (!e) return;
  t.split(' ').forEach(cls => e.classList.add(cls));
}

function _removeClass(t: string, e: HTMLElement | null = CONTAINER): void {
  if (!e) return;
  t.split(' ').forEach(cls => e.classList.remove(cls));
}

function _hasClass(t: string, e: HTMLElement | null = CONTAINER): boolean {
  if (!e) return false;
  let n = false;
  t.split(' ').forEach(cls => { if (e.classList.contains(cls)) n = true; });
  return n;
}

function _supportsTransitionEnd(): boolean {
  if ((window as any).QUnit) return false;
  const t = document.body || document.documentElement;
  if (!t) return false;
  let e = false;
  ['webkitTransitionEnd', 'transitionend'].forEach(n => { if (void 0 !== (t.style as any)[n]) e = true; });
  return e;
}

function _getAnimationDuration(t: HTMLElement): number {
  const e = window.getComputedStyle(t).transitionDuration;
  return parseFloat(e) * (e.indexOf('ms') !== -1 ? 1 : 1e3);
}

function _triggerWindowEvent(t: string): void {
  if (typeof window === 'undefined') return;
  let e: Event;
  if (document.createEvent) {
    if (typeof Event === 'function') {
      e = new Event(t);
    } else {
      e = document.createEvent('Event');
      e.initEvent(t, false, true);
    }
    window.dispatchEvent(e);
  } else if ((document as any).createEventObject) {
    (window as any).fireEvent(`on${t}`, (document as any).createEventObject());
  }
}

function _triggerEvent(t: string): void {
  _triggerWindowEvent(`layout${t}`);
  _listeners.filter(e => e.event === t).forEach(t => t.callback.call(null));
}

function _updateInlineStyle(t = 0, e = 0): void {
  if (!_styleEl) {
    _styleEl = document.createElement('style');
    _styleEl.type = 'text/css';
    document.head.appendChild(_styleEl);
  }
  const n = `
.layout-fixed .layout-1 .layout-sidenav,
.layout-fixed-offcanvas .layout-1 .layout-sidenav { top: ${t}px !important; }
.layout-container { padding-top: ${t}px !important; }
.layout-content { padding-bottom: ${e}px !important; }`;
  if (_curStyle !== n) { _curStyle = n; _styleEl.textContent = n; }
}

function _removeInlineStyle(): void {
  if (_styleEl) document.head.removeChild(_styleEl);
  _styleEl = null;
  _curStyle = null;
}

function _redrawLayoutSidenav(): boolean {
  const t = getLayoutSidenav();
  if (t && t.querySelector('.sidenav')) {
    const e = t.querySelector('.sidenav-inner') as HTMLElement;
    const n = e.scrollTop;
    const i = document.documentElement.scrollTop;
    t.style.display = 'none';
    t.offsetHeight;
    t.style.display = '';
    e.scrollTop = n;
    document.documentElement.scrollTop = i;
    return true;
  }
  return false;
}

function _getNavbarHeight(): number {
  const e = getLayoutNavbar();
  if (!e) return 0;
  if (!isSmallScreen()) return e.getBoundingClientRect().height;
  const n = e.cloneNode(true) as HTMLElement;
  n.id = '';
  n.style.visibility = 'hidden';
  n.style.position = 'absolute';
  Array.prototype.slice.call(n.querySelectorAll('.collapse.show')).forEach(el => _removeClass('show', el));
  e.parentNode?.insertBefore(n, e);
  const i = n.getBoundingClientRect().height;
  n.parentNode?.removeChild(n);
  return i;
}

function _getFooterHeight(): number {
  const t = getLayoutFooter();
  return t ? t.getBoundingClientRect().height : 0;
}

function _bindLayoutAnimationEndEvent(t: () => void, e: () => void): void {
  const i = getSidenav();
  const a = i ? _getAnimationDuration(i) + 50 : 0;
  if (!a || !i) { t(); return e(); }
  _transitionCallback = function(event) {
    if (event.target === i) { _unbindLayoutAnimationEndEvent(); e(); }
  };
  ['webkitTransitionEnd', 'transitionend'].forEach(evt => i.addEventListener(evt, _transitionCallback as any, false));
  t();
  _transitionCallbackTimeout = setTimeout(() => {
    if (_transitionCallback) _transitionCallback({ target: i });
  }, a);
}

function _unbindLayoutAnimationEndEvent(): void {
  const e = getSidenav();
  if (_transitionCallbackTimeout) { clearTimeout(_transitionCallbackTimeout); _transitionCallbackTimeout = null; }
  if (e && _transitionCallback) ['webkitTransitionEnd', 'transitionend'].forEach(n => e.removeEventListener(n, _transitionCallback as any, false));
  if (_transitionCallback) _transitionCallback = null;
}

function _bindWindowResizeEvent(): void {
  _unbindWindowResizeEvent();
  const e = () => {
    if (_resizeTimeout) { clearTimeout(_resizeTimeout); _resizeTimeout = null; }
    _triggerEvent('resize');
  };
  _resizeCallback = () => {
    if (_resizeTimeout) clearTimeout(_resizeTimeout);
    _resizeTimeout = setTimeout(e, RESIZE_DELAY);
  };
  window.addEventListener('resize', _resizeCallback, false);
}

function _unbindWindowResizeEvent(): void {
  if (_resizeTimeout) { clearTimeout(_resizeTimeout); _resizeTimeout = null; }
  if (_resizeCallback) { window.removeEventListener('resize', _resizeCallback, false); _resizeCallback = null; }
}

function _setSidenavHoverState(t: boolean): void {
  if (t) _addClass('layout-sidenav-hover'); else _removeClass('layout-sidenav-hover');
}

function _setCollapsed(t: boolean): void {
  if (isSmallScreen()) {
    if (t) _removeClass('layout-expanded');
    else setTimeout(() => _addClass('layout-expanded'), _redrawLayoutSidenav() ? 5 : 0);
  } else {
    if (t) _addClass('layout-collapsed'); else _removeClass('layout-collapsed');
  }
}

function _findParent(t: HTMLElement | null, e: string): HTMLElement | null {
  if (t && t.tagName.toUpperCase() === 'BODY') return null;
  let current: HTMLElement | null = t ? (t.parentNode as HTMLElement) : null;
  while (current && current.tagName.toUpperCase() !== 'BODY' && !current.classList.contains(e)) {
    current = current.parentNode as HTMLElement;
  }
  return current && current.tagName.toUpperCase() !== 'BODY' ? current : null;
}

function _bindSidenavMouseEvents(): void {
  if (_mouseState._sidenavMouseEnter && _mouseState._sidenavMouseLeave && _mouseState._windowTouchStart) return;
  const e = getLayoutSidenav();
  if (!e) return _unbindSidenavMouseEvents();
  if (!_mouseState._sidenavMouseEnter) {
    _mouseState._sidenavMouseEnter = () => {
      if (isSmallScreen() || !_hasClass('layout-collapsed') || isOffcanvas() || _hasClass('layout-transitioning')) return _setSidenavHoverState(false);
      _setSidenavHoverState(true);
    };
    e.addEventListener('mouseenter', _mouseState._sidenavMouseEnter, false);
    e.addEventListener('touchstart', _mouseState._sidenavMouseEnter, false);
  }
  if (!_mouseState._sidenavMouseLeave) {
    _mouseState._sidenavMouseLeave = () => _setSidenavHoverState(false);
    e.addEventListener('mouseleave', _mouseState._sidenavMouseLeave, false);
  }
  if (!_mouseState._windowTouchStart) {
    _mouseState._windowTouchStart = (evt: TouchEvent) => {
      if (!evt || !evt.target || !_findParent(evt.target as HTMLElement, '.layout-sidenav')) _setSidenavHoverState(false);
    };
    window.addEventListener('touchstart', _mouseState._windowTouchStart, true);
  }
}

function _unbindSidenavMouseEvents(): void {
  if (_mouseState._sidenavMouseEnter || _mouseState._sidenavMouseLeave || _mouseState._windowTouchStart) {
    const t = getLayoutSidenav();
    if (_mouseState._sidenavMouseEnter) {
      if (t) {
        t.removeEventListener('mouseenter', _mouseState._sidenavMouseEnter, false);
        t.removeEventListener('touchstart', _mouseState._sidenavMouseEnter, false);
      }
      _mouseState._sidenavMouseEnter = null;
    }
    if (_mouseState._sidenavMouseLeave) { if (t) t.removeEventListener('mouseleave', _mouseState._sidenavMouseLeave, false); _mouseState._sidenavMouseLeave = null; }
    if (_mouseState._windowTouchStart) { window.removeEventListener('touchstart', _mouseState._windowTouchStart as any, true); _mouseState._windowTouchStart = null; }
    _setSidenavHoverState(false);
  }
}

// Публичные методы
export function getLayoutSidenav(): HTMLElement | null { return document.querySelector('.layout-sidenav'); }
export function getSidenav(): HTMLElement | null {
  const t = getLayoutSidenav();
  return t ? (_hasClass('sidenav', t) ? t : t.querySelector('.sidenav')) : null;
}
export function getLayoutNavbar(): HTMLElement | null { return document.querySelector('.layout-navbar'); }
export function getLayoutFooter(): HTMLElement | null { return document.querySelector('.layout-footer'); }
export function getLayoutContainer(): HTMLElement | null { return document.querySelector('.layout-container'); }
export function isMobileDevice(): boolean { return void 0 !== window.orientation || navigator.userAgent.indexOf('IEMobile') !== -1; }
export function isSmallScreen(): boolean { return (window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth) < LAYOUT_BREAKPOINT; }
export function isLayout1(): boolean { return !!document.querySelector('.layout-wrapper.layout-1'); }
export function isCollapsed(): boolean { return isSmallScreen() ? !_hasClass('layout-expanded') : _hasClass('layout-collapsed'); }
export function isFixed(): boolean { return _hasClass('layout-fixed layout-fixed-offcanvas'); }
export function isOffcanvas(): boolean { return _hasClass('layout-offcanvas layout-fixed-offcanvas'); }
export function isNavbarFixed(): boolean { return _hasClass('layout-navbar-fixed') || (!isSmallScreen() && isFixed() && isLayout1()); }
export function isFooterFixed(): boolean { return _hasClass('layout-footer-fixed'); }
export function isReversed(): boolean { return _hasClass('layout-reversed'); }

export function setCollapsed(e: boolean, n = true): void {
  const i = getLayoutSidenav();
  if (i) {
    _unbindLayoutAnimationEndEvent();
    if (n && _supportsTransitionEnd()) {
      _addClass('layout-transitioning');
      if (e) _setSidenavHoverState(false);
      _bindLayoutAnimationEndEvent(() => _setCollapsed(e), () => {
        _removeClass('layout-transitioning');
        _triggerWindowEvent('resize');
        _triggerEvent('toggle');
        _setSidenavHoverState(false);
      });
    } else {
      _addClass('layout-no-transition');
      if (e) _setSidenavHoverState(false);
      _setCollapsed(e);
      setTimeout(() => {
        _removeClass('layout-no-transition');
        _triggerWindowEvent('resize');
        _triggerEvent('toggle');
        _setSidenavHoverState(false);
      }, 1);
    }
  }
}

export function toggleCollapsed(t = true): void { setCollapsed(!isCollapsed(), t); }

export function setPosition(t: boolean, e: boolean): void {
  _removeClass('layout-offcanvas layout-fixed layout-fixed-offcanvas');
  if (!t && e) _addClass('layout-offcanvas');
  else if (t && !e) { _addClass('layout-fixed'); _redrawLayoutSidenav(); }
  else if (t && e) { _addClass('layout-fixed-offcanvas'); _redrawLayoutSidenav(); }
  update();
}

export function setNavbarFixed(t: boolean): void { if (t) _addClass('layout-navbar-fixed'); else _removeClass('layout-navbar-fixed'); update(); }
export function setFooterFixed(t: boolean): void { if (t) _addClass('layout-footer-fixed'); else _removeClass('layout-footer-fixed'); update(); }
export function setReversed(t: boolean): void { if (t) _addClass('layout-reversed'); else _removeClass('layout-reversed'); }

export function update(): void {
  if ((getLayoutNavbar() && (!isSmallScreen() && isLayout1() && isFixed() || isNavbarFixed())) || (getLayoutFooter() && isFooterFixed())) {
    _updateInlineStyle(_getNavbarHeight(), _getFooterHeight());
  }
  _bindSidenavMouseEvents();
}

export function setAutoUpdate(e: boolean): void {
  if (e && !_autoUpdate) {
    on('resize.layoutHelpers:autoUpdate', () => update());
    _autoUpdate = true;
  } else if (!e && _autoUpdate) {
    off('resize.layoutHelpers:autoUpdate');
    _autoUpdate = false;
  }
}

export function on(t: string, e: () => void): void {
  const n = t.split('.');
  const a = n[0];
  let r = n.slice(1).join('.') || null;
  _listeners.push({ event: a, namespace: r, callback: e });
}

export function off(e: string): void {
  const n = e.split('.');
  const a = n[0];
  let r = n.slice(1).join('.') || null;
  _listeners.filter(t => t.event === a && t.namespace === r).forEach(el => _listeners.splice(_listeners.indexOf(el), 1));
}

export function init(): void {
  if (!_initialized) {
    _initialized = true;
    _updateInlineStyle(0);
    _bindWindowResizeEvent();
    off('init._layoutHelpers');
    on('init._layoutHelpers', () => {
      off('resize._layoutHelpers:redrawSidenav');
      on('resize._layoutHelpers:redrawSidenav', () => {
        if (isSmallScreen() && !isCollapsed()) _redrawLayoutSidenav();
      });
      if (typeof (document as any).documentMode === 'number' && (document as any).documentMode < 11) {
        off('resize._layoutHelpers:ie10RepaintBody');
        on('resize._layoutHelpers:ie10RepaintBody', () => {
          if (!isFixed()) {
            const e = document.documentElement.scrollTop;
            if (document.body) document.body.style.display = 'none';
            (document.body as any).offsetHeight;
            if (document.body) document.body.style.display = 'block';
            document.documentElement.scrollTop = e;
          }
        });
      }
    });
    _triggerEvent('init');
  }
}

export function destroy(): void {
  if (_initialized) {
    _initialized = false;
    _removeClass('layout-transitioning');
    _removeInlineStyle();
    _unbindLayoutAnimationEndEvent();
    _unbindWindowResizeEvent();
    _unbindSidenavMouseEvents();
    setAutoUpdate(false);
    off('init._layoutHelpers');
    _listeners.filter(t => t.event !== 'init').forEach(e => _listeners.splice(_listeners.indexOf(e), 1));
  }
}

export function hasActionAccess (action: string, actions?: Record<string, string>) {
  if (actions === undefined || actions[action + 'Access'] === undefined) {
    return false
  }
  return actions[action + 'Access']
}

export function deepCloneData (obj: {}){
  return JSON.parse(JSON.stringify(obj))
}

let debounceTimer: number | undefined;
export function debounce(fn: Function, delay = 300) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fn, delay);
}

