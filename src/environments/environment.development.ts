import { computed, Injectable, Signal, signal } from "@angular/core";

@Injectable({
  providedIn: 'root',
})
export class Environment {
    public host = signal("localhost");
    public useHttps = signal(false);
    public apiUrl: Signal<string> = computed(() => {
        return `${this.useHttps() ? "https" : "http"}://${this.host()}:5121/api/`;
    })
}
