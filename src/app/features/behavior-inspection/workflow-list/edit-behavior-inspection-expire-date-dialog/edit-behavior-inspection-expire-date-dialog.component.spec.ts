import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditBehaviorInspectionExpireDateDialogComponent } from './edit-behavior-inspection-expire-date-dialog.component';

describe('EditBehaviorInspectionExpireDateDialogComponent', () => {
  let component: EditBehaviorInspectionExpireDateDialogComponent;
  let fixture: ComponentFixture<EditBehaviorInspectionExpireDateDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditBehaviorInspectionExpireDateDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditBehaviorInspectionExpireDateDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
