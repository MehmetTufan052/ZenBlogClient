import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Result } from '../_models/result';
import { teamMemberDto } from '../_models/teamMemberDto';

@Injectable({
  providedIn: 'root',
})
export class TeamMemberService {
  constructor(private http:HttpClient

  ){}

  baseUrl="https://localhost:7000/api/teamMembers/";


  getAll(){
        return this.http.get<Result<teamMemberDto[]>>(this.baseUrl);
      }

      create(model:teamMemberDto){
        return this.http.post<Result<teamMemberDto>>(this.baseUrl,model);
      }

      update(model:teamMemberDto){
        return this.http.put(this.baseUrl,model)
      }

      delete(id:string){
        return this.http.delete(this.baseUrl+id)
      }
}
