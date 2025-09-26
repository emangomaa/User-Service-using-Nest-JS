import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
	private users: User[] = [];
	private nextId = 1;

	create(payload: CreateUserDto): User {
		const newUser: User = { id: this.nextId++, ...payload };
		this.users.push(newUser);
		return newUser;
	}

	findAll(): User[] {
		return this.users;
	}

	findOne(id: number): User {
		const user = this.users.find(u => u.id === id);
		if (!user) throw new NotFoundException(`User ${id} not found`);
		return user;
	}

	update(id: number, payload: UpdateUserDto): User {
		const user = this.findOne(id);
		Object.assign(user, payload);
		return user;
	}

	remove(id: number): void {
		const index = this.users.findIndex(u => u.id === id);
		if (index === -1) throw new NotFoundException(`User ${id} not found`);
		this.users.splice(index, 1);
	}
}
