import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusProcess } from './status-process';

describe('StatusProcess', () => {
  let component: StatusProcess;
  let fixture: ComponentFixture<StatusProcess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusProcess],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusProcess);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
