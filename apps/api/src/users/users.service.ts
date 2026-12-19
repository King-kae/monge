import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema.js';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private model: Model<UserDocument>) {}

  create(data: Partial<User>) { return this.model.create(data); }
  findById(id: string) { return this.model.findById(id); }
  findByEmail(email: string) { return this.model.findOne({ email: email.toLowerCase() }); }
  findByEmailWithPassword(email: string) {
    return this.model.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  }
}