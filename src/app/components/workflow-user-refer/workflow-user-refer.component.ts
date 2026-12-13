import { Component, Injectable, input, Input, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiUrls } from '../../apiurls';
import { MultiSelectDropdownComponent, SelectOption } from '../multi-select-dropdown/multi-select-dropdown.component';
import { UserCanReferRes, UsersCanReferReq } from '../../common/user-can-refer.interface';
import { BaseResponse } from '../../common/interfaces/api-base-response.interface';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { PersianDatetimePickerComponent } from '../app-persian-datetime-picker/app-persian-datetime-picker.component';
import { SleekTableComponent } from '../table/table.component';

@Component({
  selector: 'app-workflow-user-refer',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MultiSelectDropdownComponent,
    MatIconModule
  ],  templateUrl: './workflow-user-refer.component.html',
  styleUrl: './workflow-user-refer.component.scss'
})
export class WorkflowUserReferComponent implements OnInit {

  @Input() WorkflowId! : number
  @Input() FormControl! : FormControl
  users : SelectOption[] = []
  constructor(private api : ApiService,private fb : FormBuilder){}

  usersForm! : FormGroup
  ngOnInit(): void {
    this.getUsersCanRefer(1)
  }


  getUsersCanRefer(wfId : number){

     let req : UsersCanReferReq  ={
      workflowId : wfId
     }

    this.api.CallGetApi<BaseResponse<UserCanReferRes[]>>(ApiUrls.Moneylaundering.Workflow.usersCanRefer,req).subscribe(response=>{
      if(response.isSuccess){

              // this.users = response.value.map(x => ({ label: x.username.trim(), value: x.username }));
              this.users = response.value.map(x => ({ label: x.firstname+' '+x.lastname, value: x.username }));


      }
    })
  }

}
