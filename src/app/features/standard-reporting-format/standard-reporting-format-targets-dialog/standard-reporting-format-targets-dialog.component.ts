import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { StandardReportingFormatTargetsRes } from './interfaces/standard-reporting-format-targets-res.interface';
import { ApiService } from '../../../services/api.service';
import { ApiUrls } from '../../../apiurls';
import { BaseResponse } from '../../../common/interfaces/api-base-response.interface';

@Component({
  selector: 'app-standard-reporting-format-targets-dialog',
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './standard-reporting-format-targets-dialog.component.html',
  styleUrl: './standard-reporting-format-targets-dialog.component.scss'
})
export class StandardReportingFormatTargetsDialogComponent implements OnInit {


  targets! : StandardReportingFormatTargetsRes[] 

 constructor(private api : ApiService , public dialogRef: MatDialogRef<StandardReportingFormatTargetsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {requestId : number}) {}
  ngOnInit(): void {
    this.getTargets()
  }

  getTargets(){
    this.api.CallGetApi<BaseResponse<StandardReportingFormatTargetsRes[]>>(ApiUrls.Moneylaundering.StandardFormat.get,{requestId : this.data.requestId}).subscribe(response=>{

      if(response.isSuccess){
        this.targets = response.value
      }
    })
  }
}
