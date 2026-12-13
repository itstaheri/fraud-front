import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddWorkflowBaseReferMessageComponent } from './add-workflow-base-refer-message.component';

describe('AddWorkflowBaseReferMessageComponent', () => {
  let component: AddWorkflowBaseReferMessageComponent;
  let fixture: ComponentFixture<AddWorkflowBaseReferMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddWorkflowBaseReferMessageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddWorkflowBaseReferMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
