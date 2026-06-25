import { Component } from '@angular/core';
import { layoutFooterBg } from '@/utils/constants';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly layoutFooterBg = layoutFooterBg;
}
