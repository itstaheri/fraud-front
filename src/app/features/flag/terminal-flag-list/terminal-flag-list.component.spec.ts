import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminalFlagListComponent } from './terminal-flag-list.component';

describe('TerminalFlagListComponent', () => {
  let component: TerminalFlagListComponent;
  let fixture: ComponentFixture<TerminalFlagListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TerminalFlagListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TerminalFlagListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
