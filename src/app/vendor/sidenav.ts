import PerfectScrollbar from 'perfect-scrollbar';

const TRANSITION_EVENTS: string[] = ['transitionend', 'webkitTransitionEnd', 'oTransitionEnd'];
const TRANSITION_PROPERTIES: string[] = ['transition', 'MozTransition', 'webkitTransition', 'WebkitTransition', 'OTransition'];
const DELTA = 5;

export interface SideNavOptions {
  orientation?: 'vertical' | 'horizontal';
  animate?: boolean;
  accordion?: boolean;
  closeChildren?: boolean;
  showDropdownOnHover?: boolean;
  onOpen?: (instance: SideNav, item: HTMLElement, toggleLink: HTMLElement, menu: HTMLElement) => void | Promise<boolean | void>;
  onOpened?: (instance: SideNav, item: HTMLElement, toggleLink: HTMLElement, menu: HTMLElement) => void;
  onClose?: (instance: SideNav, item: HTMLElement, toggleLink: HTMLElement, menu: HTMLElement, autoClose: boolean) => void | Promise<boolean | void>;
  onClosed?: (instance: SideNav, item: HTMLElement, toggleLink: HTMLElement, menu: HTMLElement) => void;
}

// Расширение стандартного интерфейса HTMLElement для хранения ссылки на экземпляр класса
interface SideNavHTMLElement extends HTMLElement {
  sidenavInstance?: SideNav;
  _sideNavAnimationEndEventCb?: (e: Event) => void;
  _sideNavAnimationEndEventTimeout?: any;
}

export class SideNav {
  public _el: SideNavHTMLElement | null;
  public _horizontal: boolean;
  public _animate: boolean;
  public _accordion: boolean;
  public _closeChildren: boolean;
  public _showDropdownOnHover: boolean;
  public _rtl: boolean;
  public _lastWidth: number | null;

  private _onOpen: NonNullable<SideNavOptions['onOpen']>;
  private _onOpened: SideNavOptions['onOpened'];
  private _onClose: NonNullable<SideNavOptions['onClose']>;
  private _onClosed: SideNavOptions['onClosed'];

  private _scrollbar: PerfectScrollbar | null = null;
  private _inner!: HTMLElement;
  private _wrapper!: HTMLElement;
  private _prevBtn!: HTMLAnchorElement;
  private _nextBtn!: HTMLAnchorElement;

  // Слушатели событий для последующего отвязывания
  private _evntElClick: ((e: MouseEvent) => void) | null = null;
  private _evntWindowResize: (() => void) | null = null;
  private _evntPrevBtnClick: ((e: MouseEvent) => void) | null = null;
  private _evntNextBtnClick: ((e: MouseEvent) => void) | null = null;
  private _evntBodyClick: ((e: MouseEvent) => void) | null = null;
  private _evntHorizontalElClick: ((e: MouseEvent) => void) | null = null;
  private _evntInnerMousemove: ((e: MouseEvent) => void) | null = null;
  private _evntInnerMouseleave: ((e: MouseEvent) => void) | null = null;

  constructor(el: SideNavHTMLElement, options: SideNavOptions = {}, _PS: any = null) {
    this._el = el;
    this._horizontal = options.orientation === 'horizontal';
    this._animate = options.animate !== false && this._supportsTransitionEnd();
    this._accordion = options.accordion !== false;
    this._closeChildren = Boolean(options.closeChildren);
    this._showDropdownOnHover = Boolean(options.showDropdownOnHover);
    this._rtl = document.documentElement.getAttribute('dir') === 'rtl' || document.body.getAttribute('dir') === 'rtl';

    this._lastWidth = this._horizontal ? window.innerWidth : null;

    this._onOpen = options.onOpen || (() => {});
    this._onOpened = options.onOpened;
    this._onClose = options.onClose || (() => {});
    this._onClosed = options.onClosed;

    el.classList.add('sidenav');
    el.classList[this._animate ? 'remove' : 'add']('sidenav-no-animation');

    if (!this._horizontal) {
      el.classList.add('sidenav-vertical');
      el.classList.remove('sidenav-horizontal');

      const PerfectScrollbarLib = _PS || (window as any).PerfectScrollbar;

      const innerEl = el.querySelector('.sidenav-inner');
      if (PerfectScrollbarLib && innerEl) {
        this._scrollbar = new PerfectScrollbarLib(innerEl, {
          suppressScrollX: true,
          wheelPropagation: true
        });
      }
    } else {
      el.classList.add('sidenav-horizontal');
      el.classList.remove('sidenav-vertical');

      const inner = el.querySelector('.sidenav-inner') as HTMLElement;
      if (!inner) throw new Error('`.sidenav-inner` element not found.');
      this._inner = inner;
      const container = this._inner.parentNode as HTMLElement;

      let prevBtn = el.querySelector('.sidenav-horizontal-prev') as HTMLAnchorElement;
      if (!prevBtn) {
        prevBtn = document.createElement('a');
        prevBtn.href = '#';
        prevBtn.className = 'sidenav-horizontal-prev';
        container.appendChild(prevBtn);
      }
      this._prevBtn = prevBtn;

      let wrapper = el.querySelector('.sidenav-horizontal-wrapper') as HTMLElement;
      if (!wrapper) {
        wrapper = document.createElement('div');
        wrapper.className = 'sidenav-horizontal-wrapper';
        wrapper.appendChild(this._inner);
        container.appendChild(wrapper);
      }
      this._wrapper = wrapper;

      let nextBtn = el.querySelector('.sidenav-horizontal-next') as HTMLAnchorElement;
      if (!nextBtn) {
        nextBtn = document.createElement('a');
        nextBtn.href = '#';
        nextBtn.className = 'sidenav-horizontal-next';
        container.appendChild(nextBtn);
      }
      this._nextBtn = nextBtn;

      this._innerPosition = 0;
      this.update();
    }

    this._bindEvents();
    el.sidenavInstance = this;
  }

  public open(el: HTMLElement, closeChildren: boolean = this._closeChildren): void {
    const item = this._findUnopenedParent(this._getItem(el, true), closeChildren);
    if (!item) return;

    const toggleLink = this._getLink(item, true);

    this._promisify(this._onOpen, this, item, toggleLink, this._findMenu(item))
      .then(() => {
        if (!this._horizontal || !this._isRoot(item)) {
          if (this._animate) {
            window.requestAnimationFrame(() => this._toggleAnimation(true, item, false));
            if (this._accordion) this._closeOther(item, closeChildren);
          } else {
            item.classList.add('open');
            if (this._onOpened) this._onOpened(this, item, toggleLink, this._findMenu(item));
            if (this._accordion) this._closeOther(item, closeChildren);
          }
        } else {
          this._toggleDropdown(true, item, closeChildren);
          if (this._onOpened) this._onOpened(this, item, toggleLink, this._findMenu(item));
        }
      })
      .catch(() => {});
  }

  public close(el: HTMLElement, closeChildren: boolean = this._closeChildren, _autoClose = false): void {
    const item = this._getItem(el, true);
    const toggleLink = this._getLink(el, true);

    if (!item.classList.contains('open') || item.classList.contains('disabled')) return;

    this._promisify(this._onClose, this, item, toggleLink, this._findMenu(item), _autoClose)
      .then(() => {
        if (!this._horizontal || !this._isRoot(item)) {
          if (this._animate) {
            window.requestAnimationFrame(() => this._toggleAnimation(false, item, closeChildren));
          } else {
            item.classList.remove('open');

            if (closeChildren) {
              const opened = item.querySelectorAll('.sidenav-item.open');
              for (let i = 0, l = opened.length; i < l; i++) {
                opened[i].classList.remove('open');
              }
            }

            if (this._onClosed) this._onClosed(this, item, toggleLink, this._findMenu(item));
          }
        } else {
          this._toggleDropdown(false, item, closeChildren);
          if (this._onClosed) this._onClosed(this, item, toggleLink, this._findMenu(item));
        }
      })
      .catch(() => {});
  }

  public toggle(el: HTMLElement, closeChildren: boolean = this._closeChildren): void {
    const item = this._getItem(el, true);
    if (item.classList.contains('open')) {
      this.close(item, closeChildren);
    } else {
      this.open(item, closeChildren);
    }
  }

  public closeAll(closeChildren: boolean = this._closeChildren): void {
    if (!this._el) return;
    const opened = this._el.querySelectorAll('.sidenav-inner > .sidenav-item.open');
    for (let i = 0, l = opened.length; i < l; i++) {
      this.close(opened[i] as HTMLElement, closeChildren);
    }
  }

  public setActive(el: HTMLElement, active: boolean, openTree = true, deactivateOthers = true): void {
    if (!this._el) return;
    let item = this._getItem(el, false);

    if (active && deactivateOthers) {
      const activeItems = this._el.querySelectorAll('.sidenav-inner .sidenav-item.active');
      for (let i = 0, l = activeItems.length; i < l; i++) {
        activeItems[i].classList.remove('active');
      }
    }

    if (active && openTree) {
      const parentItem = this._findParent(item, 'sidenav-item', false);
      if (parentItem) this.open(parentItem);
    }

    while (item) {
      item.classList[active ? 'add' : 'remove']('active');
      item = this._findParent(item, 'sidenav-item', false) as HTMLElement;
    }
  }

  public setDisabled(el: HTMLElement, disabled: boolean): void {
    this._getItem(el, false).classList[disabled ? 'add' : 'remove']('disabled');
  }

  public isActive(el: HTMLElement): boolean {
    return this._getItem(el, false).classList.contains('active');
  }

  public isOpened(el: HTMLElement): boolean {
    return this._getItem(el, false).classList.contains('open');
  }

  public isDisabled(el: HTMLElement): boolean {
    return this._getItem(el, false).classList.contains('disabled');
  }

  public update(): void {
    if (!this._horizontal) {
      if (this._scrollbar) {
        this._scrollbar.update();
      }
    } else {
      this.closeAll();

      const wrapperWidth = Math.round(this._wrapper.getBoundingClientRect().width);
      const innerWidth = this._innerWidth;
      let position = this._innerPosition;

      if ((wrapperWidth - position) > innerWidth) {
        position = wrapperWidth - innerWidth;
        if (position > 0) position = 0;
        this._innerPosition = position;
      }

      this._updateSlider(wrapperWidth, innerWidth, position);
    }
  }

  private _updateSlider(wrapperWidth: number | null = null, innerWidth: number | null = null, position: number | null = null): void {
    const _wrapperWidth = wrapperWidth !== null ? wrapperWidth : Math.round(this._wrapper.getBoundingClientRect().width);
    const _innerWidth = innerWidth !== null ? innerWidth : this._innerWidth;
    const _position = position !== null ? position : this._innerPosition;

    if (_position === 0) this._prevBtn.classList.add('disabled');
    else this._prevBtn.classList.remove('disabled');

    if (_innerWidth + _position <= _wrapperWidth) this._nextBtn.classList.add('disabled');
    else this._nextBtn.classList.remove('disabled');
  }

  private _promisify(fn: Function, ...args: any[]): Promise<any> {
    const result = fn(...args);
    if (result instanceof Promise) {
      return result;
    }
    return result === false ? Promise.reject() : Promise.resolve();
  }

  public destroy(): void {
    if (!this._el) return;

    this._unbindEvents();

    const items = this._el.querySelectorAll('.sidenav-item');
    for (let i = 0, l = items.length; i < l; i++) {
      this._unbindAnimationEndEvent(items[i] as SideNavHTMLElement);
      items[i].classList.remove('sidenav-item-animating');
      items[i].classList.remove('open');
      (items[i] as HTMLElement).style.overflow = '';
      (items[i] as HTMLElement).style.height = '';
    }

    const menus = this._el.querySelectorAll('.sidenav-menu');
    for (let i2 = 0, l2 = menus.length; i2 < l2; i2++) {
      (menus[i2] as HTMLElement).style.marginRight = '';
      (menus[i2] as HTMLElement).style.marginLeft = '';
    }

    this._el.classList.remove('sidenav-no-animation');

    if (this._wrapper) {
      if (this._prevBtn.parentNode) this._prevBtn.parentNode.removeChild(this._prevBtn);
      if (this._nextBtn.parentNode) this._nextBtn.parentNode.removeChild(this._nextBtn);
      if (this._wrapper.parentNode) {
        this._wrapper.parentNode.insertBefore(this._inner, this._wrapper);
        this._wrapper.parentNode.removeChild(this._wrapper);
      }
      this._inner.style.marginLeft = '';
      this._inner.style.marginRight = '';
    }

    this._el.sidenavInstance = undefined;
    delete this._el.sidenavInstance;

    this._el = null;
    this._horizontal = false;
    this._animate = false;
    this._accordion = false;
    this._closeChildren = false;
    this._showDropdownOnHover = false;
    this._rtl = false;
    this._onOpen = () => {};
    this._onOpened = undefined;
    this._onClose = () => {};
    this._onClosed = undefined;

    if (this._scrollbar) {
      this._scrollbar.destroy();
      this._scrollbar = null;
    }

    // Очистка ссылок на элементы DOM
    this._inner = null!;
    this._prevBtn = null!;
    this._wrapper = null!;
    this._nextBtn = null!;
  }

  private _getLink(el: HTMLElement, toggle: boolean): HTMLElement {
    let found: HTMLElement[] = [];
    const selector = toggle ? 'sidenav-toggle' : 'sidenav-link';

    if (el.classList.contains(selector)) {
      found = [el];
    } else if (el.classList.contains('sidenav-item')) {
      found = this._findChild(el, [selector]);
    }

    if (!found.length) throw new Error(`\`${selector}\` element not found.`);

    return found[0];
  }

  private _getItem(el: HTMLElement, toggle: boolean): HTMLElement {
    let item: HTMLElement | null = null;
    const selector = toggle ? 'sidenav-toggle' : 'sidenav-link';

    if (el.classList.contains('sidenav-item')) {
      if (this._findChild(el, [selector]).length) item = el;
    } else if (el.classList.contains(selector)) {
      const parent = el.parentNode as HTMLElement;
      item = parent && parent.classList.contains('sidenav-item') ? parent : null;
    }

    if (!item) {
      throw new Error(`${toggle ? 'Toggable ' : ''}\`.sidenav-item\` element not found.`);
    }

    return item;
  }

  private _findUnopenedParent(item: HTMLElement | null, closeChildren: boolean): HTMLElement | null {
    let tree: HTMLElement[] = [];
    let parentItem: HTMLElement | null = null;

    while (item) {
      if (item.classList.contains('disabled')) {
        parentItem = null;
        tree = [];
      } else {
        if (!item.classList.contains('open')) parentItem = item;
        tree.push(item);
      }

      item = this._findParent(item, 'sidenav-item', false);
    }

    if (!parentItem) return null;
    if (tree.length === 1) return parentItem;

    tree = tree.slice(0, tree.indexOf(parentItem));

    for (let i = 0, l = tree.length; i < l; i++) {
      tree[i].classList.add('open');

      if (this._accordion && tree[i].parentNode) {
        let openedItems = this._findChild(tree[i].parentNode as HTMLElement, ['sidenav-item', 'open']);

        for (let j = 0, k = openedItems.length; j < k; j++) {
          if (openedItems[j] === tree[i]) continue;
          openedItems[j].classList.remove('open');

          if (closeChildren) {
            let openedChildren = openedItems[j].querySelectorAll('.sidenav-item.open');

            for (let x = 0, z = openedChildren.length; x < z; x++) {
              openedChildren[x].classList.remove('open');
            }
          }
        }
      }
    }

    return parentItem;
  }

  private _closeOther(item: HTMLElement, closeChildren: boolean): void {
    if (!item.parentNode) return;
    const opened = this._findChild(item.parentNode as HTMLElement, ['sidenav-item', 'open']);

    for (let i = 0, l = opened.length; i < l; i++) {
      if (opened[i] !== item) this.close(opened[i], closeChildren, true);
    }
  }

  private _toggleAnimation(open: boolean, item: SideNavHTMLElement, closeChildren: boolean): void {
    const toggleLink = this._getLink(item, true);
    const menu = this._findMenu(item);

    this._unbindAnimationEndEvent(item);

    const linkHeight = Math.round(toggleLink.getBoundingClientRect().height);

    item.style.overflow = 'hidden';

    const clearItemStyle = () => {
      item.classList.remove('sidenav-item-animating');
      item.classList.remove('sidenav-item-closing');
      item.style.overflow = '';
      item.style.height = '';

      if (!this._horizontal) this.update();
    };

    if (open) {
      item.style.height = `${linkHeight}px`;
      item.classList.add('sidenav-item-animating');
      item.classList.add('open');

      this._bindAnimationEndEvent(item, () => {
        clearItemStyle();
        if (this._onOpened) this._onOpened(this, item, toggleLink, menu);
      });

      setTimeout(() => item.style.height = `${linkHeight + Math.round(menu.getBoundingClientRect().height)}px`, 50);
    } else {
      item.style.height = `${linkHeight + Math.round(menu.getBoundingClientRect().height)}px`;
      item.classList.add('sidenav-item-animating');
      item.classList.add('sidenav-item-closing');

      this._bindAnimationEndEvent(item, () => {
        item.classList.remove('open');
        clearItemStyle();

        if (closeChildren) {
          const opened = item.querySelectorAll('.sidenav-item.open');
          for (let i = 0, l = opened.length; i < l; i++) {
            opened[i].classList.remove('open');
          }
        }

        if (this._onClosed) this._onClosed(this, item, toggleLink, menu);
      });

      setTimeout(() => item.style.height = `${linkHeight}px`, 50);
    }
  }

  private _toggleDropdown(show: boolean, item: HTMLElement, closeChildren: boolean): void {
    const menu = this._findMenu(item);

    if (show) {
      const wrapperWidth = Math.round(this._wrapper.getBoundingClientRect().width);
      const position = this._innerPosition;
      const itemOffset = this._getItemOffset(item);
      const itemWidth = Math.round(item.getBoundingClientRect().width);

      if ((itemOffset - DELTA) <= (-1 * position)) {
        this._innerPosition = -1 * itemOffset;
      } else if ((itemOffset + position + itemWidth + DELTA) >= wrapperWidth) {
        if (itemWidth > wrapperWidth) {
          this._innerPosition = -1 * itemOffset;
        } else {
          this._innerPosition = -1 * (itemOffset + itemWidth - wrapperWidth);
        }
      }

      item.classList.add('open');

      const menuWidth = Math.round(menu.getBoundingClientRect().width);

      if ((itemOffset + this._innerPosition + menuWidth) > wrapperWidth && menuWidth < wrapperWidth && menuWidth > itemWidth) {
        menu.style[this._rtl ? 'marginRight' : 'marginLeft'] = `-${menuWidth - itemWidth}px`;
      }

      this._closeOther(item, closeChildren);
      this._updateSlider();
    } else {
      const toggle = this._findChild(item, ['sidenav-toggle']);

      if (toggle.length) toggle[0].removeAttribute('data-hover');
      item.classList.remove('open');
      menu.style[this._rtl ? 'marginRight' : 'marginLeft'] = '';

      if (closeChildren) {
        const opened = menu.querySelectorAll('.sidenav-item.open');
        for (let i = 0, l = opened.length; i < l; i++) {
          opened[i].classList.remove('open');
        }
      }
    }
  }

  private _slide(direction: 'next' | 'prev'): void {
    const wrapperWidth = Math.round(this._wrapper.getBoundingClientRect().width);
    const innerWidth = this._innerWidth;
    let newPosition: number;

    if (direction === 'next') {
      newPosition = this._getSlideNextPos();

      if (innerWidth + newPosition < wrapperWidth) {
        newPosition = wrapperWidth - innerWidth;
      }
    } else {
      newPosition = this._getSlidePrevPos();

      if (newPosition > 0) newPosition = 0;
    }

    this._innerPosition = newPosition;
    this.update();
  }

  private _getSlideNextPos(): number {
    const wrapperWidth = Math.round(this._wrapper.getBoundingClientRect().width);
    const position = this._innerPosition;
    let curItem = this._inner.childNodes[0] as HTMLElement;
    let left = 0;

    while (curItem) {
      if (curItem.tagName) {
        let curItemWidth = Math.round(curItem.getBoundingClientRect().width);

        if ((left + position - DELTA) <= wrapperWidth && (left + position + curItemWidth + DELTA) >= wrapperWidth) {
          if (curItemWidth > wrapperWidth && left === (-1 * position)) left += curItemWidth;
          break;
        }

        left += curItemWidth;
      }

      curItem = curItem.nextSibling as HTMLElement;
    }

    return -1 * left;
  }

  private _getSlidePrevPos(): number {
    const wrapperWidth = Math.round(this._wrapper.getBoundingClientRect().width);
    const position = this._innerPosition;
    let curItem = this._inner.childNodes[0] as HTMLElement;
    let left = 0;

    while (curItem) {
      if (curItem.tagName) {
        let curItemWidth = Math.round(curItem.getBoundingClientRect().width);

        if ((left - DELTA) <= (-1 * position) && (left + curItemWidth + DELTA) >= (-1 * position)) {
          if (curItemWidth <= wrapperWidth) left = left + curItemWidth - wrapperWidth;
          break;
        }

        left += curItemWidth;
      }

      curItem = curItem.nextSibling as HTMLElement;
    }

    return -1 * left;
  }

  private _getItemOffset(item: HTMLElement): number {
    let curItem = this._inner.childNodes[0] as HTMLElement;
    let left = 0;

    while (curItem && curItem !== item) {
      if (curItem.tagName) {
        left += Math.round(curItem.getBoundingClientRect().width);
      }

      curItem = curItem.nextSibling as HTMLElement;
    }

    return left;
  }

  private _bindAnimationEndEvent(el: SideNavHTMLElement, handler: (e: Event) => void): void {
    const cb = (e: Event) => {
      if (e.target !== el) return;
      this._unbindAnimationEndEvent(el);
      handler(e);
    };

    let durationStr = window.getComputedStyle(el).transitionDuration;
    let duration = parseFloat(durationStr) * (durationStr.indexOf('ms') !== -1 ? 1 : 1000);

    el._sideNavAnimationEndEventCb = cb;
    TRANSITION_EVENTS.forEach(ev => el.addEventListener(ev, el._sideNavAnimationEndEventCb!, false));

    el._sideNavAnimationEndEventTimeout = setTimeout(() => {
      cb({ target: el } as unknown as Event);
    }, duration + 50);
  }

  private _unbindAnimationEndEvent(el: SideNavHTMLElement): void {
    const cb = el._sideNavAnimationEndEventCb;

    if (el._sideNavAnimationEndEventTimeout) {
      clearTimeout(el._sideNavAnimationEndEventTimeout);
      el._sideNavAnimationEndEventTimeout = null;
    }

    if (!cb) return;

    TRANSITION_EVENTS.forEach(ev => el.removeEventListener(ev, cb, false));
    el._sideNavAnimationEndEventCb = undefined;
  }

  private _bindEvents(): void {
    if (!this._el) return;

    this._evntElClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const toggleLink = target.classList.contains('sidenav-toggle') ?
        target :
        this._findParent(target, 'sidenav-toggle', false);

      if (toggleLink) {
        e.preventDefault();

        if (toggleLink.getAttribute('data-hover') !== 'true') {
          this.toggle(toggleLink);
        }
      }
    };
    this._el.addEventListener('click', this._evntElClick);

    this._evntWindowResize = () => {
      if (!this._horizontal) {
        this.update();
      } else if (this._lastWidth !== window.innerWidth) {
        this._lastWidth = window.innerWidth;
        this.update();
      }
    };
    window.addEventListener('resize', this._evntWindowResize);

    if (this._horizontal) {
      this._evntPrevBtnClick = (e: MouseEvent) => {
        e.preventDefault();
        if (this._prevBtn.classList.contains('disabled')) return;
        this._slide('prev');
      };
      this._prevBtn.addEventListener('click', this._evntPrevBtnClick);

      this._evntNextBtnClick = (e: MouseEvent) => {
        e.preventDefault();
        if (this._nextBtn.classList.contains('disabled')) return;
        this._slide('next');
      };
      this._nextBtn.addEventListener('click', this._evntNextBtnClick);

      this._evntBodyClick = (e: MouseEvent) => {
        if (!this._inner.contains(e.target as Node) && this._el!.querySelectorAll('.sidenav-inner > .sidenav-item.open').length) {
          this.closeAll();
        }
      };
      document.body.addEventListener('click', this._evntBodyClick);

      this._evntHorizontalElClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const link = target.classList.contains('sidenav-link') ? target : this._findParent(target, 'sidenav-link', false);
        if (link && !link.classList.contains('sidenav-toggle')) this.closeAll();
      };
      this._el.addEventListener('click', this._evntHorizontalElClick);

      if (this._showDropdownOnHover) {
        this._evntInnerMousemove = (e: MouseEvent) => {
          let curItem = this._findParent(e.target as HTMLElement, 'sidenav-item', false);
          let item: HTMLElement | null = null;

          while (curItem) {
            item = curItem;
            curItem = this._findParent(curItem, 'sidenav-item', false);
          }

          if (item && !item.classList.contains('open')) {
            const toggle = this._findChild(item, ['sidenav-toggle']);

            if (toggle.length) {
              toggle[0].setAttribute('data-hover', 'true');
              this.open(toggle[0], this._closeChildren);

              setTimeout(() => {
                if (toggle[0]) toggle[0].removeAttribute('data-hover');
              }, 500);
            }
          }
        };
        this._inner.addEventListener('mousemove', this._evntInnerMousemove);

        this._evntInnerMouseleave = () => {
          this.closeAll();
        };
        this._inner.addEventListener('mouseleave', this._evntInnerMouseleave);
      }
    }
  }

  private _unbindEvents(): void {
    if (!this._el) return;

    if (this._evntElClick) {
      this._el.removeEventListener('click', this._evntElClick);
      this._evntElClick = null;
    }

    if (this._evntWindowResize) {
      window.removeEventListener('resize', this._evntWindowResize);
      this._evntWindowResize = null;
    }

    if (this._evntPrevBtnClick) {
      this._prevBtn.removeEventListener('click', this._evntPrevBtnClick);
      this._evntPrevBtnClick = null;
    }

    if (this._evntNextBtnClick) {
      this._nextBtn.removeEventListener('click', this._evntNextBtnClick);
      this._evntNextBtnClick = null;
    }

    if (this._evntBodyClick) {
      document.body.removeEventListener('click', this._evntBodyClick);
      this._evntBodyClick = null;
    }

    if (this._evntHorizontalElClick) {
      this._el.removeEventListener('click', this._evntHorizontalElClick);
      this._evntHorizontalElClick = null;
    }

    if (this._evntInnerMousemove) {
      this._inner.removeEventListener('mousemove', this._evntInnerMousemove);
      this._evntInnerMousemove = null;
    }

    if (this._evntInnerMouseleave) {
      this._inner.removeEventListener('mouseleave', this._evntInnerMouseleave);
      this._evntInnerMouseleave = null;
    }
  }

  private _findMenu(item: HTMLElement): HTMLElement {
    let curEl = item.childNodes[0] as HTMLElement;
    let menu: HTMLElement | null = null;

    while (curEl && !menu) {
      if (curEl.classList && curEl.classList.contains('sidenav-menu')) menu = curEl;
      curEl = curEl.nextSibling as HTMLElement;
    }

    if (!menu) throw new Error('Cannot find `.sidenav-menu` element for the current `.sidenav-toggle`');

    return menu;
  }

  private _isRoot(item: HTMLElement): boolean {
    return !this._findParent(item, 'sidenav-item', false);
  }

  private _findParent(el: HTMLElement, cls: string, throwError = true): HTMLElement | null {
    if (el.tagName.toUpperCase() === 'BODY') return null;
    let parent = el.parentNode as HTMLElement;
    while (parent && parent.tagName && parent.tagName.toUpperCase() !== 'BODY' && !parent.classList.contains(cls)) {
      parent = parent.parentNode as HTMLElement;
    }

    const result = parent && parent.tagName && parent.tagName.toUpperCase() !== 'BODY' ? parent : null;

    if (!result && throwError) throw new Error(`Cannot find \`.${cls}\` parent element`);

    return result;
  }

  private _findChild(el: HTMLElement, cls: string[]): HTMLElement[] {
    const items = el.childNodes;
    const found: HTMLElement[] = [];

    for (let i = 0, l = items.length; i < l; i++) {
      const item = items[i] as HTMLElement;
      if (item.classList) {
        let passed = 0;

        for (let j = 0; j < cls.length; j++) {
          if (item.classList.contains(cls[j])) passed++;
        }

        if (cls.length === passed) found.push(item);
      }
    }

    return found;
  }

  private _supportsTransitionEnd(): boolean {
    if ((window as any).QUnit) {
      return false;
    }

    const el = document.body || document.documentElement;
    let result = false;

    TRANSITION_PROPERTIES.forEach(evnt => {
      if (typeof (el.style as any)[evnt] !== 'undefined') result = true;
    });

    return result;
  }

  private get _innerWidth(): number {
    const items = this._inner.childNodes;
    let width = 0;

    for (let i = 0, l = items.length; i < l; i++) {
      const item = items[i] as HTMLElement;
      if (item.tagName) {
        width += Math.round(item.getBoundingClientRect().width);
      }
    }

    return width;
  }

  private get _innerPosition(): number {
    const property = this._rtl ? 'marginRight' : 'marginLeft';
    return parseInt(this._inner.style[property] || '0px');
  }

  private set _innerPosition(value: number) {
    const property = this._rtl ? 'marginRight' : 'marginLeft';
    this._inner.style[property] = `${value}px`;
  }
}
