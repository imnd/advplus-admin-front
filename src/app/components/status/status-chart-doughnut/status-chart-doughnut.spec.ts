import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusChartDoughnut } from './status-chart-doughnut';

describe('StatusChartDoughnut', () => {
  let component: StatusChartDoughnut;
  let fixture: ComponentFixture<StatusChartDoughnut>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusChartDoughnut],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusChartDoughnut);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
