import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Button } from './button';

@Component({
  standalone: true,
  imports: [Button],
  template: '<cuc-button>Jetzt klicken</cuc-button>',
})
class ButtonHostComponent {}

describe('Button', () => {
  let component: Button;
  let fixture: ComponentFixture<Button>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button, ButtonHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(Button);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the projected button text', () => {
    const hostFixture = TestBed.createComponent(ButtonHostComponent);

    hostFixture.detectChanges();

    const button = hostFixture.debugElement.query(By.css('button')).nativeElement as HTMLButtonElement;

    expect(button.textContent?.trim()).toBe('Jetzt klicken');
    expect(button.getAttribute('aria-label')).toBeNull();
  });
});
