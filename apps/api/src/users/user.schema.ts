import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum Role {
    Customer = 'customer',
    Admin = 'admin',
    Vendor = 'vendor',
}

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true, lowercase: true })
    email: string;

    @Prop({ required: true })
    passwordHash: string;

    @Prop({ enum: Role, default: Role.Customer })
    role: Role;

    @Prop() 
    phone?: string;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);