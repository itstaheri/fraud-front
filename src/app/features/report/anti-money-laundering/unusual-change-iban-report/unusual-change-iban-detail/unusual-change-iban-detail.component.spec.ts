import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnusualChangeIbanDetailComponent } from './unusual-change-iban-detail.component';

describe('UnusualChangeIbanDetailComponent', () => {
  let component: UnusualChangeIbanDetailComponent;
  let fixture: ComponentFixture<UnusualChangeIbanDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnusualChangeIbanDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnusualChangeIbanDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
