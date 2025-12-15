import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink], // 👈 ESTO ES LO QUE FALTABA
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
})
export class HomeComponent {}
