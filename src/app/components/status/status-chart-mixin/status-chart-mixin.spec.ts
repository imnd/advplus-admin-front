import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusChartMixin } from './status-chart-mixin';

describe('StatusChartMixin', () => {
  let component: StatusChartMixin;
  let fixture: ComponentFixture<StatusChartMixin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusChartMixin],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusChartMixin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
