import { Injectable, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Environment } from '../../environments/environment.development';

export interface CountryDto {
  code: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private environment = inject(Environment);

  public countries = httpResource<CountryDto[]>(() => `${this.environment.apiUrl()}Countries`);

  public detectedCountry = httpResource<CountryDto>(
    () => `${this.environment.apiUrl()}Countries/detect`,
  );
}
