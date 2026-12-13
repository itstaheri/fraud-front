import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowBaseReferMessageComponent } from './workflow-base-refer-message.component';

describe('WorkflowBaseReferMessageComponent', () => {
  let component: WorkflowBaseReferMessageComponent;
  let fixture: ComponentFixture<WorkflowBaseReferMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowBaseReferMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkflowBaseReferMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
