import { computed, Injectable, Signal, signal } from "@angular/core";

@Injectable({
  providedIn: 'root',
})
export class Environment {
    public host = signal<string>(localStorage.getItem("hostIp") === null ? 'localhost' : localStorage.getItem("hostIp")!);
    public useHttps = signal(false);
    public apiUrl = computed(() => {
        return `${this.useHttps() ? "https" : "http"}://${this.host()}:5121/api/`;
    })
    public libraryDebugView = signal<boolean>(localStorage.getItem("libraryDebugView") === "true" ? true : false);
    public libraryFpsMonitor = signal<boolean>(localStorage.getItem("libraryFpsMonitor") === "true" ? true : false);
}
