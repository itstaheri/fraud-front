import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CaptchaComponent } from '../../../components/captcha/captcha.component';
import { CaptchaReq } from '../../../components/captcha/interfaces/captcha-validate-req';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';
import { CaptchaRes } from '../../../components/captcha/interfaces/captcha-res.interface';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { TokenService } from '../../../services/token.service';
import { AuthResponse } from '../../../common/interfaces/auth-response.interface';
import { SSEService } from '../../../services/sse.service';

@Component({
  selector: 'app-otp.component',
  imports: [ReactiveFormsModule, CommonModule, MatIconModule, CaptchaComponent],
  templateUrl: './otp.component.component.html',
  styleUrl: './otp.component.component.scss'
})
export class OtpComponentComponent {
refreshCaptcha(): void {

}

  

  captchaRes? : CaptchaRes 
  authForm: FormGroup; 
  userCaptchaInput: any;
  
  constructor(private sse: SSEService,private auth : AuthService,private http: HttpClient, private fb: FormBuilder,private router : Router,private tokenService : TokenService,private api : ApiService) {
    this.authForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }
  ngOnInit(): void {

    if(this.auth.isAuthenticated())
      this.router.navigate(["/"])

    
  }

  login(){
    var request  =  {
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
    this.api.CallPostApiWithoutToken<BaseResponse<AuthResponse>>(ApiUrls.Identity.Auth.login_ldap,request,captchaHeader).subscribe(response =>{
      if(response.isSuccess){


       

        this.tokenService.setToken(response.value.token.accessToken,response.value.token.accessToken.refreshToken)


        localStorage.setItem("Username",response.value.username)

        this.auth.loadUserFromToken()
     
      
        this.router.navigate(["/dashboard"])



      }else{
        this.refreshCaptcha()
      }
    })

  
  }

  captcha(event : CaptchaRes) 
  
  {
    this.captchaRes = event

  }

}
