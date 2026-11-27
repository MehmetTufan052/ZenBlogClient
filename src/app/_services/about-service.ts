import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Result } from '../_models/result';
import { aboutDto } from '../_models/aboutDto';

@Injectable({
  providedIn: 'root',
})
export class AboutService {
  constructor(private http:HttpClient

  ){}

  baseUrl="https://localhost:7000/api/abouts/";


  getAll(){
        return this.http.get<Result<aboutDto[]>>(this.baseUrl);
      }

      create(model:aboutDto){
        return this.http.post<Result<aboutDto>>(this.baseUrl,model);
      }

      update(model:aboutDto){
        return this.http.put(this.baseUrl,model)
      }

      delete(id:string){
        return this.http.delete(this.baseUrl+id)
      }
}
