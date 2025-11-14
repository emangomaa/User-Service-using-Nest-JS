import axios, { AxiosInstance } from 'axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface CreateStripeCustomerPayload {
	email: string;
	name: string;
}

@Injectable()
export class PaymentService {
	private readonly logger = new Logger(PaymentService.name);
	private readonly http: AxiosInstance;

	private readonly maxAttempts = 5;
	private readonly retryDelayMs = 1000;

	constructor(private readonly configService: ConfigService) {
		this.http = axios.create();
	}

	async createStripeCustomer(payload: CreateStripeCustomerPayload): Promise<string> {
		const baseUrl = this.configService.get<string>('PAYMENT_URL');
		const apiKey = this.configService.get<string>('PAYMENT_API_KEY');

		if (!baseUrl) throw new Error('PAYMENT_URL is not configured');
		if (!apiKey) throw new Error('PAYMENT_API_KEY is not configured');

		const url = `${baseUrl.replace(/\/$/, '')}/credit-card/create-stripe-customer`;

		let lastError: unknown;

		for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
			try {
				const { data } = await this.http.post(
					url,
					{
						email: payload.email,
						name: payload.name,
					},
					{
						headers: {
							'x-api-key': apiKey,
							'content-type': 'application/json',
						},
						timeout: 5000,
					}
				);

				const stripeCustomerId = data?.stripeCustomerId;
				if (!stripeCustomerId) {
					throw new Error('stripeCustomerId missing in payment service response');
				}

				return stripeCustomerId;
			} catch (error) {
				lastError = error;
				this.logger.error(
					`Failed to create Stripe customer (attempt ${attempt}/${this.maxAttempts})`,
					error instanceof Error ? error.stack : undefined
				);

				if (attempt < this.maxAttempts) {
					await new Promise((resolve) => setTimeout(resolve, this.retryDelayMs));
				}
			}
		}

		if (lastError instanceof Error) throw lastError;
		throw new Error('Unable to create Stripe customer');
	}
}

