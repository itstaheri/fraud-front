// services/menu.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ApiUrls } from '../apiurls';
import { BaseResponse } from '../common/interfaces/api-base-response.interface';
import { MenuResponse } from '../components/sidebar/menu.interface';


@Injectable({
  providedIn: 'root'
})
export class MenuService {

  constructor(private http: ApiService) { }

  getUserMenus(): Observable<MenuResponse> {
    return this.http.CallGetApi<MenuResponse>(ApiUrls.Identity.Auth.get_menus);
  }
}