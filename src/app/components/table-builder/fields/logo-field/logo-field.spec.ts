import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogoField } from './logo-field';

describe('LogoField', () => {
  let component: LogoField;
  let fixture: ComponentFixture<LogoField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoField],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoField);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
