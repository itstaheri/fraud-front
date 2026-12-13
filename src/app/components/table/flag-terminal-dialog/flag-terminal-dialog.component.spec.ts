import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlagTerminalDialogComponent } from './flag-terminal-dialog.component';

describe('FlagTerminalDialogComponent', () => {
  let component: FlagTerminalDialogComponent;
  let fixture: ComponentFixture<FlagTerminalDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlagTerminalDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FlagTerminalDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
