import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaField } from './media-field';

describe('MediaField', () => {
  let component: MediaField;
  let fixture: ComponentFixture<MediaField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaField],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaField);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
