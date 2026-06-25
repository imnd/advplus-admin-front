import { Component, ElementRef, AfterViewInit, OnDestroy, input, Input } from '@angular/core';
import PerfectScrollbar from 'perfect-scrollbar';
import { SideNav } from '@/vendor/sidenav';

@Component({
  selector: 'ui-side-nav',
  standalone: true,
  templateUrl: './side-nav.html',
  styleUrl: './side-nav.scss',
})
export class UiSideNav implements AfterViewInit, OnDestroy {
  @Input() orientation?: string = 'vertical';

  animate = input<boolean>(true);
  accordion = input<boolean>(true);
  closeChildren = input<boolean>(false);
  showDropdownOnHover = input<boolean>(false);

  onOpen?: () => void;
  onOpened?: () => void;
  onClose?: () => void;
  onClosed?: () => void;

  private sidenav: any = null;

  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    const currentOrientation = this.orientation === 'horizontal' ? 'horizontal' : 'vertical';

    this.sidenav = new SideNav(
      this.el.nativeElement,
      {
        orientation: currentOrientation,
        animate: this.animate(),
        accordion: this.accordion(),
        closeChildren: this.closeChildren(),
        showDropdownOnHover: this.showDropdownOnHover(),
        onOpen: this.onOpen,
        onOpened: this.onOpened,
        onClose: this.onClose,
        onClosed: this.onClosed
      },
      PerfectScrollbar
    );
  }

  ngOnDestroy(): void {
    if (this.sidenav) {
      this.sidenav.destroy();
    }
    this.sidenav = null;
  }
}
