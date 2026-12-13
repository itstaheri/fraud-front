import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BehaviorInspectionStartWorkflowImportComponent } from './behavior-inspection-start-workflow-import.component';

describe('BehaviorInspectionStartWorkflowImportComponent', () => {
  let component: BehaviorInspectionStartWorkflowImportComponent;
  let fixture: ComponentFixture<BehaviorInspectionStartWorkflowImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BehaviorInspectionStartWorkflowImportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BehaviorInspectionStartWorkflowImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
