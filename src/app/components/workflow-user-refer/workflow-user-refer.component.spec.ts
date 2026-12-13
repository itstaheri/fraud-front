import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkflowUserReferComponent } from './workflow-user-refer.component';

describe('WorkflowUserReferComponent', () => {
  let component: WorkflowUserReferComponent;
  let fixture: ComponentFixture<WorkflowUserReferComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkflowUserReferComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkflowUserReferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
