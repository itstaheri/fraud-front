import { Component, OnDestroy, ViewChild } from '@angular/core';
import { OnInit } from '../../../../../node_modules/@angular/core/index';
import { HttpClient, HttpParams, HttpHeaders, HttpErrorResponse, HttpClientModule } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { f } from "../../../../../node_modules/@angular/material/icon-module.d-COXCrhrh";
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AuthResponse } from '../../../common/interfaces/auth-response.interface';
import { BaseResponse, BaseResponseWithNoResult } from '../../../common/interfaces/api-base-response.interface';
import { TokenService } from '../../../services/token.service';
import { ApiUrls } from '../../../apiurls';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { CaptchaComponent } from "../../../components/captcha/captcha.component";
import { CaptchaRes } from '../../../components/captcha/interfaces/captcha-res.interface';
import { CaptchaReq } from '../../../components/captcha/interfaces/captcha-validate-req';
import { otpValidateReq } from '../interfaces/otp-validate-req.interface';
import { LoginLdapRes } from '../interfaces/login-ldap-res.interface';
import { interval, Subscription, takeWhile } from 'rxjs';
import { LoginRequest } from '../interfaces/login-req.interface';
import { SSEService } from '../../../services/sse.service';

@Component({
  selector: 'app-auth.component',
  imports: [ReactiveFormsModule, CommonModule, MatIconModule, CaptchaComponent],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss'
})
export class AuthComponent implements OnInit , OnDestroy {
refreshCaptcha(): void {

}

  
private initialTimeInSeconds: number = 2 * 60; 
  
  remainingTime: number = this.initialTimeInSeconds; 
  displayTime: string = '02:00'; 
  
  isCounting: boolean = false; 
  
  private subscription: Subscription = new Subscription();
  captchaRes? : CaptchaRes 
  authForm: FormGroup; 
  otpForm : FormGroup;
  userCaptchaInput: any;
  requestId! : string;
  showOtpCodeField : boolean = false;
    @ViewChild(CaptchaComponent) captchaComponent!: CaptchaComponent;

  constructor(private sse : SSEService,private auth : AuthService, private fb: FormBuilder,private router : Router,private tokenService : TokenService,private api : ApiService) {
    this.authForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.otpForm = this.fb.group({
      code : [''],
      username : ['']
    })
  }
  ngOnInit(): void {

    if(this.auth.isAuthenticated())
      this.router.navigate(["/"])

    
  }
  login(){

    var req : LoginRequest = {
      username : this.authForm.value.username,
      password : this.authForm.value.password,
      
    }
        if(this.captchaRes == null)
      return;


    const captchaReq : CaptchaReq = {
      captchaId : this.captchaRes.id,
      userInput : this.userCaptchaInput
    }
    const captchaHeader = {
    'Captcha': JSON.stringify(captchaReq)
    };
    
    this.api.CallPostApi<BaseResponse<LoginLdapRes>>(ApiUrls.Identity.Auth.login_ldap,req,captchaHeader).subscribe(response=>{


      if(response.isSuccess){
        this.showOtpCodeField = true;
        this.requestId = response.value.requestId;
        this.resetTimer()

      }else{
        this.showOtpCodeField = false;
      }
    })

       this.captchaComponent.generateNewCaptcha()

  }

  // login(){
  //   var request  =  {
  //     username : this.authForm.value.username,
  //     password : this.authForm.value.password,
  //   }
  //   if(this.captchaRes == null)
  //     return;


  //   const captchaReq : CaptchaReq = {
  //     captchaId : this.captchaRes.id,
  //     userInput : this.userCaptchaInput
  //   }
  //   const captchaHeader = {
  //   'Captcha': JSON.stringify(captchaReq)
  //   };
  //   this.api.CallPostApiWithoutToken<BaseResponse<AuthResponse>>(ApiUrls.Identity.Auth.login_ldap,request,captchaHeader).subscribe(response =>{
  //     if(response.isSuccess){




  //       this.tokenService.setToken(response.value.token.accessToken)

  //       localStorage.setItem("Username",response.value.username)

  //       this.auth.loadUserFromToken()
     
  //       this.router.navigate(["/"])



  //     }else{
  //       this.refreshCaptcha()
  //     }
  //   })

  
  // }
  confirmOTP(){
    var confirmOtpReq  : otpValidateReq=  {
      code : this.otpForm.value.code,
      requestId : this.requestId
    }
    if(this.captchaRes == null)
      return;


    const captchaReq : CaptchaReq = {
      captchaId : this.captchaRes.id,
      userInput : this.userCaptchaInput
    }
    const captchaHeader = {
    'Captcha': JSON.stringify(captchaReq)
    };
    this.api.CallPostApiWithoutToken<BaseResponse<AuthResponse>>(ApiUrls.Identity.Auth.confirm,confirmOtpReq,captchaHeader).subscribe(response =>{


      if(response.isSuccess){


        debugger
        this.tokenService.setToken(response.value.token.accessToken,response.value.token.refreshToken)

        localStorage.setItem("Username",response.value.username)

        this.auth.loadUserFromToken()

        
        this.router.navigate(["/dashboard"])



      }else{
      }
    })
       this.captchaComponent.generateNewCaptcha()

  
  }
  captcha(event : CaptchaRes) 
  
  {
    this.captchaRes = event

  }


  startTimer(): void {
    if (this.isCounting || this.remainingTime === 0) {
      return; 
    }

    this.isCounting = true;
    
    this.subscription = interval(1000)
      .pipe(
        takeWhile(() => this.remainingTime > 0)
      )
      .subscribe(() => {
        this.remainingTime--;
        this.updateDisplay();

        if (this.remainingTime === 0) {
          this.isCounting = false;
          this.onTimerFinish(); 
          this.authForm.get("Captcha")?.setValue('')
        }
      });
  }

  pauseTimer(): void {
    if (this.isCounting) {
      this.isCounting = false;
      this.subscription.unsubscribe(); 
    }
  }

  resumeTimer(): void {
    if (!this.isCounting && this.remainingTime > 0) {
        this.startTimer();
    }
  }
  
  resetTimer(): void {
    this.pauseTimer(); 
    
    this.remainingTime = this.initialTimeInSeconds;
    this.updateDisplay();
    
    this.startTimer(); 
  }

  toggleTimer(): void {
      if (this.isCounting) {
          this.pauseTimer();
      } else {
          this.resumeTimer();
      }
  }

  private updateDisplay(): void {
    const minutes = Math.floor(this.remainingTime / 60);
    const seconds = this.remainingTime % 60;
    
    const minString = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const secString = seconds < 10 ? `0${seconds}` : `${seconds}`;

    this.displayTime = `${minString}:${secString}`;
  }

  onTimerFinish(): void {
    this.showOtpCodeField = false
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}


