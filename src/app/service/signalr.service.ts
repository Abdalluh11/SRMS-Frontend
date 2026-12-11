import { Injectable, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { TokenService } from '../core/authentication/token.service';

@Injectable({
  providedIn: 'root'
})
export class SignalRService {
  private hubConnection: signalR.HubConnection;


  public isConnected = signal<boolean>(false);

  constructor(private readonly tokenService: TokenService) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5172/hubs/kitchen', {
        accessTokenFactory: () => this.tokenService.token?.access_token ?? '',
         skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    this.startConnection();
  }

  private startConnection() {
    this.hubConnection
      .start()
      .then(() => {
        console.log('✅ SignalR Connected');
        this.isConnected.set(true);
      })
      .catch((err) => {
        console.error(' SignalR Connection Error:', err);

        setTimeout(() => this.startConnection(), 5000);
      });
  }


  async waitForConnection(): Promise<void> {
    return new Promise((resolve) => {
      const checkConnection = () => {
        if (this.isConnected()) {
          resolve();
        } else {
          setTimeout(checkConnection, 100);
        }
      };
      checkConnection();
    });
  }


  async joinDepartmentGroup(departmentId: number): Promise<void> {
    await this.waitForConnection();
    if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('JoinKitchenDepartment', String(departmentId));
      console.log(`✅ Joined department group: ${departmentId}`);
    }
  }
}
