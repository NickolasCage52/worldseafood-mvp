import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../../database/entities/customer.entity';

export type TelegramProfile = {
  telegramId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
};

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly repo: Repository<Customer>,
  ) {}

  async findOrCreateByTelegram(profile: TelegramProfile): Promise<Customer> {
    let customer = await this.repo.findOne({ where: { telegramId: profile.telegramId } });
    if (!customer) {
      customer = this.repo.create({
        telegramId: profile.telegramId,
        username: profile.username,
        firstName: profile.firstName,
        lastName: profile.lastName,
      });
      await this.repo.save(customer);
    } else {
      if (
        profile.firstName !== customer.firstName ||
        profile.lastName !== customer.lastName ||
        profile.username !== customer.username
      ) {
        customer.firstName = profile.firstName ?? customer.firstName;
        customer.lastName = profile.lastName ?? customer.lastName;
        customer.username = profile.username ?? customer.username;
        await this.repo.save(customer);
      }
    }
    return customer;
  }

  async findOne(id: string): Promise<Customer | null> {
    return this.repo.findOne({ where: { id } });
  }

  async updateProfile(id: string, data: Partial<Pick<Customer, 'contactName' | 'contactPhone' | 'organizationName' | 'address'>>): Promise<Customer> {
    const customer = await this.repo.findOneOrFail({ where: { id } });
    Object.assign(customer, data);
    return this.repo.save(customer);
  }
}
