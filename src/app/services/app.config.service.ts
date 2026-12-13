import { Injectable } from "@angular/core";

@Injectable({
    providedIn : "root"
})

export class ApiConfigService{
    public apiBaseUrl = "";
    constructor(){
        
        const env = (window as any).__env || {}
        this.apiBaseUrl = env.apiBaseUrl || ""
    }
}
