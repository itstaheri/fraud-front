import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckboxTreeItemComponent } from './checkbox-tree-item.component';

describe('CheckboxTreeItemComponent', () => {
  let component: CheckboxTreeItemComponent;
  let fixture: ComponentFixture<CheckboxTreeItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckboxTreeItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckboxTreeItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
