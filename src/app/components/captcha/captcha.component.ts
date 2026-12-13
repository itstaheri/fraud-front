import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, input, model, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { ApiService } from '../../services/api.service';
import { BaseResponse } from '../../common/interfaces/api-base-response.interface';
import { CaptchaRes } from './interfaces/captcha-res.interface';
import { ApiUrls } from '../../apiurls';

@Component({
  selector: 'app-captcha',
imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './captcha.component.html',
  styleUrl: './captcha.component.scss'
})
export class CaptchaComponent {


  constructor(private api : ApiService){

  }
  

  public userInput = model<string>('');
  @Output() captchaGenerated = new EventEmitter<CaptchaRes>();

  public currentCaptchaImage: string = ''; 
  public isLoading: boolean = false;
  

  ngOnInit(): void {
    this.generateNewCaptcha();
  }
 


  generateNewCaptcha(): void {
    this.isLoading = true;
    this.userInput.set("")
 
    this.api.CallGetApiWithoutToken<BaseResponse<CaptchaRes>>(ApiUrls.Identity.Captcha.generate).subscribe(response => {
      if(response.isSuccess){

        this.currentCaptchaImage =  'data:image/png;base64,' + response.value.image
        this.captchaGenerated.emit(response.value);
      }
    })
      this.isLoading = false;

  }
  

 
}
