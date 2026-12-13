import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { ApiUrls } from "../apiurls";

@Injectable({providedIn:'root'})
export class SSEService{

    private eventSource! : EventSource
    connect(userId : number){

        return new Observable(obs=>{
  this.eventSource = new EventSource(
            //  'http://localhost:5213/v1/sse/connect/'+userId,
            ApiUrls.Moneylaundering.SSE.connect+"/"+userId
        )
     

        this.eventSource.onmessage = (event)=>{
            obs.next(event.data)
        }
        })
      

    }

}