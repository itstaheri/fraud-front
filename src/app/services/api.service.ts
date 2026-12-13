// import {AfterViewInit, Component, inject, Injectable, ViewChild} from '@angular/core';
// import {HttpClient, HttpClientModule, HttpHeaders, HttpParams, HttpResponse} from '@angular/common/http';
// import { finalize, map, Observable } from 'rxjs';
// import { Router } from '@angular/router';
// import { response } from 'express';
// import { ApiUrls } from '../apiurls';
// import { TokenService } from './token.service';
// import { ApiConfigService } from './app.config.service';
// @Injectable({
//     providedIn: 'root',
    
//   })

//   export class ApiService implements AfterViewInit {

//     static currentUser : any={
         
//     };
  


//     constructor(private http: HttpClient,private tokenService : TokenService,private config:ApiConfigService) {


//     }
//   ngAfterViewInit(): void {

//   }






//     private getToken() : string{

     
//         let token = this.tokenService.getToken()  ?? ''
//         return token;


      
//     }

//     public CallDeleteApi<T>(customUrl: string, customHeaders?: { [key: string]: string | string[] }): Observable<T> {
    
//     let headers = new HttpHeaders({
//         'Content-Type': 'application/json',
//     });

//     if (customHeaders) {
//         Object.keys(customHeaders).forEach(key => {
//             headers = headers.set(key, customHeaders[key]);
//         });
//     }

//     const httpOptions = {
//         headers: headers,
//         withCredentials: true
//     };

//     return this.http.delete<T>(this.config.apiBaseUrl + customUrl, { observe: 'response', ...httpOptions }).pipe(map((response: HttpResponse<any>) => {
        
//         return response.body;
//     }));
// }
//     public CallPostApi<T>(customUrl: string, apiBody: any,customHeaders?: { [key: string]: string | string[] }) : Observable<T> {
       
//   let headers = new HttpHeaders({
//     'Content-Type': 'application/json',
//   });

//   if (customHeaders) {
//     Object.keys(customHeaders).forEach(key => {
//       headers = headers.set(key, customHeaders[key]);
//     });
//   }
      
//       const httpOptions = {
//         headers: headers,
//         withCredentials : true

//       };

//       return this.http.post<T>(this.config.apiBaseUrl + customUrl,apiBody,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

//         return response.body;
//       })); 
//     }
    
    
//     public CallPutApi<T>(customUrl: string, apiBody: any) : Observable<T> {
       
//       let token : string = this.getToken();
      
//          const httpOptions = {
//         headers: new HttpHeaders({
//           'Content-Type': 'application/json',
//           'Authorization': token 
//         }),
//         withCredentials : true

//       };

//       return this.http.put<T>(this.config.apiBaseUrl + customUrl,apiBody,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

//         return response.body;
//       })); 
//     }
    
//     public CallGetApi<T>(customUrl: string , params?: any) : Observable<T> {

//       let token : string = this.getToken();


//       const httpOptions = {
//         headers: new HttpHeaders({
//           'Content-Type': 'application/json',
//           'Authorization': token 
//         }),
//         params : params
//       };

//       return this.http.get<T>(this.config.apiBaseUrl + customUrl,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

//         return response.body;
//       }));
//     }
 
 

//     public CallGetApiWithoutToken<T>(customUrl: string, params?: any) : Observable<T> {
//       const httpOptions = {
//         headers: new HttpHeaders({
//           'Content-Type': 'application/json'
//         }),
//         params : params,
//         withCredentials : true

//       };

      
//       return this.http.get<T>(this.config.apiBaseUrl + customUrl,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

//         return response.body;
//       }));   

//     }

//  public async downloadFileFromUrl(fileUrl: string, defaultFileName: string = 'downloaded_file') {
//     try {
//         const token: string = `Bearer ${this.getToken()}`;

//         const response = await fetch(this.config.apiBaseUrl + fileUrl, {
//             method: 'GET',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': token  
//             }
//         });

//         if (!response.ok) {
//             throw new Error(`خطا در دریافت فایل: وضعیت ${response.status} ${response.statusText}`);
//         }

//         const blob = await response.blob();

//         let fileName = defaultFileName;
//         const contentDisposition = response.headers.get('Content-Disposition');
//         if (contentDisposition) {
//             const match = contentDisposition.match(/filename=["']?([^"']+)["']?/i);
//             if (match && match[1]) {
//                 fileName = match[1];
//             }
//         }

//         const url = window.URL.createObjectURL(blob);

//         const a = document.createElement('a');
//         a.href = url;
//         a.download = fileName;

//         document.body.appendChild(a);
//         a.click();
//         document.body.removeChild(a);

//         window.URL.revokeObjectURL(url);

//     } catch (error) {
//         console.error('عملیات دانلود با خطا مواجه شد:', error);
//         alert('در دانلود فایل خطایی رخ داد. لطفاً آدرس را بررسی کنید.');
//     }
// }
//     public CallPostApiWithoutToken<T>(
//   customUrl: string, 
//   apiBody?: any, 
//   customHeaders?: { [key: string]: string | string[] }
// ) {
//   let headers = new HttpHeaders({
//     'Content-Type': 'application/json',
//   });

//   if (customHeaders) {
//     Object.keys(customHeaders).forEach(key => {
//       headers = headers.set(key, customHeaders[key]);
//     });
//   }

//   var httpOptions = {
//     headers: headers,
//     withCredentials: true
//   };

//   return this.http.post<T>(
//     this.config.apiBaseUrl + customUrl, 
//     apiBody, 
//     { 
//       observe: 'response', 
//       ...httpOptions 
//     }
//   ).pipe(
//     map((response: HttpResponse<any>) => {
//       return response.body;
//     })
//   );
// }

   

//   }


import {AfterViewInit, Component, inject, Injectable, ViewChild} from '@angular/core';
import {HttpClient, HttpClientModule, HttpHeaders, HttpParams, HttpResponse} from '@angular/common/http';
import { finalize, map, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { response } from 'express';
import { ApiUrls } from '../apiurls';
import { TokenService } from './token.service';
import { ApiConfigService } from './app.config.service';
@Injectable({
    providedIn: 'root',
    
  })

  export class ApiService implements AfterViewInit {

    static currentUser : any={
         
    };
  


    constructor(private http: HttpClient,private tokenService : TokenService,private config:ApiConfigService) {


    }
  ngAfterViewInit(): void {

  }





    private getToken() : string{

     
        let token = this.tokenService.getToken()  ?? ''
        return token;


      
    }

    private removeNullFields(body: any): any {
      if (body === null || body === undefined) {
        return body;
      }
      if (Array.isArray(body)) {
        return body.map(item => this.removeNullFields(item));
      }
      if (typeof body === 'object' && body.constructor === Object) {
        const cleaned: any = {};
        Object.keys(body).forEach(key => {
          const value = body[key];
          if (value !== null && value !== undefined) {
            cleaned[key] = value;
          }
        });
        return cleaned;
      }
      return body;
    }

    public CallDeleteApi<T>(customUrl: string, customHeaders?: { [key: string]: string | string[] }): Observable<T> {
    
    let headers = new HttpHeaders({
        'Content-Type': 'application/json',
    });

    if (customHeaders) {
        Object.keys(customHeaders).forEach(key => {
            headers = headers.set(key, customHeaders[key]);
        });
    }

    const httpOptions = {
        headers: headers,
        withCredentials: true
    };

    return this.http.delete<T>(this.config.apiBaseUrl + customUrl, { observe: 'response', ...httpOptions }).pipe(map((response: HttpResponse<any>) => {
        
        return response.body;
    }));
}
    public CallPostApi<T>(customUrl: string, apiBody: any,customHeaders?: { [key: string]: string | string[] }) : Observable<T> {
       
  let headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  if (customHeaders) {
    Object.keys(customHeaders).forEach(key => {
      headers = headers.set(key, customHeaders[key]);
    });
  }
      
      const httpOptions = {
        headers: headers,
        withCredentials : true

      };

      const cleanedBody = this.removeNullFields(apiBody);

      return this.http.post<T>(this.config.apiBaseUrl + customUrl, cleanedBody, {observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

        return response.body;
      })); 
    }
    
    
    public CallPutApi<T>(customUrl: string, apiBody: any) : Observable<T> {
       
      let token : string = this.getToken();
      
         const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': token 
        }),
        withCredentials : true

      };

      const cleanedBody = this.removeNullFields(apiBody);

      return this.http.put<T>(this.config.apiBaseUrl + customUrl, cleanedBody, {observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

        return response.body;
      })); 
    }
    
    public CallGetApi<T>(customUrl: string , params?: any) : Observable<T> {

      let token : string = this.getToken();


      const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': token 
        }),
        params : params
      };

      return this.http.get<T>(this.config.apiBaseUrl + customUrl,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

        return response.body;
      }));
    }
 
 

    public CallGetApiWithoutToken<T>(customUrl: string, params?: any) : Observable<T> {
      const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        }),
        params : params,
        withCredentials : true

      };

      
      return this.http.get<T>(this.config.apiBaseUrl + customUrl,{observe:'response',...httpOptions}).pipe(map((response : HttpResponse<any>)=>{

        return response.body;
      }));   

    }

 public async downloadFileFromUrl(fileUrl: string, defaultFileName: string = 'downloaded_file') {
    try {
        const token: string = `Bearer ${this.getToken()}`;

        const response = await fetch(this.config.apiBaseUrl + fileUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token  
            }
        });

        if (!response.ok) {
            throw new Error(`خطا در دریافت فایل: وضعیت ${response.status} ${response.statusText}`);
        }

        const blob = await response.blob();

        let fileName = defaultFileName;
        const contentDisposition = response.headers.get('Content-Disposition');
        if (contentDisposition) {
            const match = contentDisposition.match(/filename=["']?([^"']+)["']?/i);
            if (match && match[1]) {
                fileName = match[1];
            }
        }

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error('عملیات دانلود با خطا مواجه شد:', error);
        alert('در دانلود فایل خطایی رخ داد. لطفاً آدرس را بررسی کنید.');
    }
}
    public CallPostApiWithoutToken<T>(
  customUrl: string, 
  apiBody?: any, 
  customHeaders?: { [key: string]: string | string[] }
) {
  let headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  if (customHeaders) {
    Object.keys(customHeaders).forEach(key => {
      headers = headers.set(key, customHeaders[key]);
    });
  }

  var httpOptions = {
    headers: headers,
    withCredentials: true
  };

  const cleanedBody = this.removeNullFields(apiBody);

  return this.http.post<T>(
    this.config.apiBaseUrl + customUrl, 
    cleanedBody, 
    { 
      observe: 'response', 
      ...httpOptions 
    }
  ).pipe(
    map((response: HttpResponse<any>) => {
      return response.body;
    })
  );
}

   

  }