import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusItemLayout } from './status-item-layout';

describe('StatusItemLayout', () => {
  let component: StatusItemLayout;
  let fixture: ComponentFixture<StatusItemLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusItemLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusItemLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
