import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Result } from '../_models/result';
import { socialDto } from '../_models/socialDto';

@Injectable({
  providedIn: 'root',
})
export class SocialService {
  constructor(private http:HttpClient

  ){}

  baseUrl="https://localhost:7000/api/socials/";


  getAll(){
        return this.http.get<Result<socialDto[]>>(this.baseUrl);
      }

      create(model:socialDto){
        return this.http.post<Result<socialDto>>(this.baseUrl,model);
      }

      update(model:socialDto){
        return this.http.put(this.baseUrl,model)
      }

      delete(id:string){
        return this.http.delete(this.baseUrl+id)
      }

      getBlogById(id:string){
        return this.http.get<Result<socialDto>>(this.baseUrl+id);
      }
}
