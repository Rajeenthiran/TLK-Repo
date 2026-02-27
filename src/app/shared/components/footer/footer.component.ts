import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiButtonComponent } from '../ui-button/ui-button.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, UiButtonComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  subscribe(event: Event) {
    event.preventDefault();
    alert('Subscribed successfully!');
  }
}
