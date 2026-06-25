import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgComponentOutlet } from '@angular/common';
import { StatusText } from '../status-text/status-text';
import { StatusChartDoughnut } from '../status-chart-doughnut/status-chart-doughnut';
import { StatusChartMixin } from '../status-chart-mixin/status-chart-mixin';
import { StatusProcess } from '../status-process/status-process';
import { StatusItemLayout } from '../status-item-layout/status-item-layout';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-status',
  imports: [ NgComponentOutlet ],
  templateUrl: './status.html',
})
export class Status implements OnChanges {
  private http = inject(HttpClient);

  @Input() apiEndpoint?: string;
  @Input() filters: Record<string, any> = {};
  @Input() forceFilters: Record<string, any> = {};

  statuses: any[] = [];
  loading = true;

  componentMap: Record<string, any> = {
    StatusChartDoughnut,
    StatusChartMixin,
    StatusItemLayout,
    StatusProcess,
    StatusText,
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['apiEndpoint'] || changes['filters']) {
      if (this.apiEndpoint) this.fetchData();
    }
  }

  getQueryParams() {
    return {
      filters: JSON.stringify(Object.assign({}, this.filters, this.forceFilters))
    };
  }

  async fetchData() {
    const loadingTimeout = setTimeout(() => this.loading = true, 100);
    try {
      const response: any = await firstValueFrom(
        this.http.get(this.apiEndpoint!, { params: this.getQueryParams() })
      );
      this.statuses = response.data.data;
    } finally {
      clearTimeout(loadingTimeout);
      this.loading = false;
    }
  }

  getComponent(name: string) {
    return this.componentMap[name];
  }
}
