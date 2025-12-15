import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SiteHeaderComponent } from '../site-header/site-header';
import { SiteFooterComponent } from '../site-footer/site-footer';

@Component({
  selector: 'app-site-layout',
  standalone: true,
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  templateUrl: './site-layout.html',
  styleUrls: ['./site-layout.css'],
})
export class SiteLayoutComponent {}
