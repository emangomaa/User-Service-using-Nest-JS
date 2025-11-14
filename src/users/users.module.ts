import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User, UserSchema } from './user.entity';
import { PaymentModule } from '../payment/payment.module';

@Module({
	imports: [
		MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
		PaymentModule,
	],
	controllers: [UsersController],
	providers: [UsersService],
})
export class UsersModule {}
