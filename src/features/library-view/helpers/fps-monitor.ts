import { ChangeDetectionStrategy, Component, DestroyRef, inject, afterNextRender} from '@angular/core';
import Stats from 'stats.js';
import { beforeRender } from 'angular-three';

@Component({
  selector: 'library-fps-monitor',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryFpsMonitor {
  private stats!: Stats;
  private destroyRef = inject(DestroyRef);

  constructor() {

    beforeRender(() => {
      this.stats?.begin();
      this.stats?.end();
    });

    afterNextRender(() => {
      this.stats = new Stats();
      this.stats.showPanel(0);

      this.stats.dom.style.position = 'fixed';
      this.stats.dom.style.top = '0';
      this.stats.dom.style.left = '0';
      this.stats.dom.style.zIndex = '9999';

      document.body.appendChild(this.stats.dom);
    });

    this.destroyRef.onDestroy(() => {
      this.stats?.dom.remove();
    });
  }
}
