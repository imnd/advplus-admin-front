import { Component, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  imports: [],
  templateUrl: './avatar.html',
})
export class Avatar {
  username = input<string>('');
  filePath = input<string>('');
  size = input<number>(40);
  color = input<string>('');

  get initials (): string {
    return this.username().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  // случайный цвет на основе имени, как в vue-avatar
  get bgColor (): string {
    const colors = ['#e53935','#8e24aa','#1e88e5','#00897b','#43a047','#fb8c00','#6d4c41'];
    const index = this.username().charCodeAt(0) % colors.length;
    return colors[index];
  };
}
