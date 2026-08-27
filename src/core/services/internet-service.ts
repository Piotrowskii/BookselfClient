import { computed, effect, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { ConnectionStatus, Network } from '@capacitor/network'
import { Environment } from '../../environments/environment.development';
import { httpResource } from '@angular/common/http';
import { PluginListenerHandle } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class InternetService implements OnDestroy{
  private environment = inject(Environment);
  private networkListener: PluginListenerHandle | undefined;
  private pingInterval: number | undefined;

  private capacitorStatus = signal<ConnectionStatus | undefined>(undefined); 
  private apiConnection = httpResource(() => this.environment.apiUrl()+"test/ping");
  public hasInternetConnection = computed<boolean>(() => {
    const capStatus = this.capacitorStatus();
    if(!capStatus || !capStatus.connected) return false;

    if(this.apiConnection.error()) return false;

    return this.apiConnection.hasValue();
  })


  constructor(){
    this.initializeNetworkMonitoring();
  }

  private async initializeNetworkMonitoring(){
    const status = await Network.getStatus();
    this.handleStatusChange(status);

    this.networkListener = await Network.addListener('networkStatusChange', status => {
      this.handleStatusChange(status);
    });
  }

  private async handleStatusChange(status: ConnectionStatus){
    this.capacitorStatus.set(status);

    if(status.connected){
      this.apiConnection.reload();
      this.startPolling();
    }
    else{
      this.stopPolling();
    }
  }

  private startPolling(){
    this.stopPolling();
    this.pingInterval = setInterval(() => {
      this.apiConnection.reload();
    }, 30000)
  }

  private stopPolling(){
    if (this.pingInterval){
      clearInterval(this.pingInterval);
    }
  }

  ngOnDestroy(): void {
    this.stopPolling();
    if(this.networkListener){
      this.networkListener.remove();
    }
  }
}
