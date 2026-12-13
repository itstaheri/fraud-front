import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkInsertBehaviorInspectionTableComponent } from './bulk-insert-behavior-inspection-table.component';

describe('BulkInsertBehaviorInspectionTableComponent', () => {
  let component: BulkInsertBehaviorInspectionTableComponent;
  let fixture: ComponentFixture<BulkInsertBehaviorInspectionTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkInsertBehaviorInspectionTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkInsertBehaviorInspectionTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
