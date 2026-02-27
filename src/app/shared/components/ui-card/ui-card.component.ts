import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ui-card',
  imports: [CommonModule],
  templateUrl: './ui-card.component.html',
  styleUrl: './ui-card.component.css'
})
export class UiCardComponent {
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() imageUrl?: string;
  @Input() badge?: string;
  @Input() hoverable = false;

  @Output() cardClick = new EventEmitter<void>();

  onClick(): void {
    if (this.hoverable) {
      this.cardClick.emit();
    }
  }
}
