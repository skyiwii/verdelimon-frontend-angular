import { Component } from '@angular/core';
import { SiteLayoutComponent  } from './layout/site-layout/site-layout';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SiteLayoutComponent ],
  template: `<app-site-layout />`,
})
export class AppComponent {}
