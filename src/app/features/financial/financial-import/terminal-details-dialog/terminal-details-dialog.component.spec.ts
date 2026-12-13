import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminalDetailsDialogComponent } from './terminal-details-dialog.component';

describe('TerminalDetailsDialogComponent', () => {
  let component: TerminalDetailsDialogComponent;
  let fixture: ComponentFixture<TerminalDetailsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TerminalDetailsDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TerminalDetailsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
