import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaymentService } from '../payment/payment.service';

@Injectable()
export class UsersService {
	constructor(
		@InjectModel(User.name) private readonly userModel: Model<UserDocument>,
		private readonly paymentService: PaymentService
	) {}

	async create(payload: CreateUserDto): Promise<User> {
		const existing = await this.userModel.findOne({ email: payload.email });
		if (existing) {
			throw new Error(`User with email ${payload.email} already exists`);
		}
		const stripeCustomerId = await this.paymentService.createStripeCustomer({
			email: payload.email,
			name: payload.name,
		});

		const created = await this.userModel.create({
			...payload,
			stripeCustomerId,
		});
		const user = created.toObject();
		return user;
	}

	async findAll(): Promise<User[]> {
		const docs = await this.userModel.find().lean();
		return docs as unknown as User[];
	}

	async findOne(id: string): Promise<User> {
		const user = await this.userModel.findById(id).lean();
		if (!user) throw new NotFoundException(`User ${id} not found`);
		return user as unknown as User;
	}

	async update(id: string, payload: UpdateUserDto): Promise<User> {
		const updated = await this.userModel
			.findByIdAndUpdate(id, payload, { new: true, runValidators: true })
			.lean();
		if (!updated) throw new NotFoundException(`User ${id} not found`);
		return updated as unknown as User;
	}

	async remove(id: string): Promise<void> {
		const res = await this.userModel.findByIdAndDelete(id);
		if (!res) throw new NotFoundException(`User ${id} not found`);
	}
}
