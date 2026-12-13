import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferInstanceDialogComponent } from './refer-instance-dialog.component';

describe('ReferInstanceDialogComponent', () => {
  let component: ReferInstanceDialogComponent;
  let fixture: ComponentFixture<ReferInstanceDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReferInstanceDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReferInstanceDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
